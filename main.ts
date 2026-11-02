import express from 'express';
import fs from 'fs';
import path from "path";
import { fileValidation } from './modules/fileValidator.ts';
import { authenticate, uploadFile, getFile } from './modules/sftp.ts';
import generateBillingFile from './modules/billing-generator.ts';

type Application = express.Application;
type Response = express.Response;
type Request = express.Request;
type Next = express.NextFunction;

const app: Application = express();
const PORT: number = 3000;
const uploadBasePath: string = "./uploads";
const fileNameRegex: RegExp = /bank_billing_\d*_\d*(.csv|.json)/;
const dateRegex: RegExp = /(\d{8})/;

// banks will typically have whitelisted IPs
const IP_WHITELIST = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
function ipWhitelistMiddleware(req: Request, res: Response, next: Next) {
    const clientIp: string = req.headers['x-forwarded-for']?.[0] || req.socket.remoteAddress || ""; 

    if (IP_WHITELIST.includes(clientIp)) {
        next(); // IP is whitelisted, proceed to the route
    } else {
        res.status(403).json({ error: 'Your IP is not authorized.' });
    }
};

app.use(express.json());

app.use(ipWhitelistMiddleware);

const sftpInstance = await authenticate({
    host: process.env.sftpServer,
    port: process.env.port,
    username: process.env.sftpUser,
    password: process.env.password, 
    retries: 3,
    timeout: 10000,
})

app.post('/upload', async (req: Request, res: Response): Promise<Response> => {

    let fileType: "json" | "csv" | null = null;
    let fileData: Buffer;

    const fileName: string = req.originalUrl.split("=")?.[1] || "";
    if(!fileName) return res.status(400).send('No file name provided');
    try 
    {
        fileData = fs.readFileSync(path.join(uploadBasePath, fileName))
        if(!fileNameRegex.test(fileName)) return res.status(400).send('Incorrect file name');
        fileType = fileValidation(fileData); // check if the file is a csv or json
    } 
    catch (error) 
    {
        if (error instanceof Error)
        {
            return res.status(400).send(error.message);
        }
        else return res.status(400).send(error);
    }

    if(fileType !== null)
    {
        const date: string = fileName.match(dateRegex)?.[0] || "";
        await uploadFile(sftpInstance, fileData, `billing/${date}`, fileName);
        fs.unlinkSync(path.join(uploadBasePath, fileName)) // delete file
    }
    else
    {
        fs.unlinkSync(path.join(uploadBasePath, fileName)) // delete file
        return res.status(400).send('Incorrect file type');
    }
    return res.status(201).send("Upload successful");
});


app.post('/generate-file', async (req: Request, res: Response): Promise<Response> => {

    const rowLimit: number = req.body.rowLimit || 50; // default to 50 if no rowLimit specified
    const fileInfo = await generateBillingFile(rowLimit, uploadBasePath);

    return res.status(201).send(`File generated: ${fileInfo.fileName}`)
});

app.get('/retrieve-file', async (req: Request, res: Response): Promise<void | Response> => {

    const fileName: string = req.originalUrl.split("=")?.[1] || "";
    if(!fileName) return res.status(400).send('No file name provided');

    const downloadDir: string = "./downloads";
    const downloadFile: string = path.join(downloadDir, fileName)
    const date: string = fileName.match(dateRegex)?.[0] || "";

    await getFile(sftpInstance, `billing/${date}/${fileName}`, downloadFile);

    res.download(downloadFile, (err) => {
        if (err) {
            console.error('Download error:', err);
            return;
          }

          fs.unlinkSync(downloadFile); // delete file once downloaded
    });
});

// 
app.get('/', (req: Request, res: Response): Response => {

    return res.status(201).send("Welcome to the Bank Filing Server")
});

app.listen(PORT, (): void => {
    console.log(`⚡️ Server is running at http://localhost:${PORT}`);
});