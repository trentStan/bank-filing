import SftpClient from "ssh2-sftp-client";
import path from "path";

// checks existing connection instance prior to sftp client request
async function checkConnection(connInst: SftpClient): Promise<boolean>
{
    const isConnected = await connInst.exists("");

    if(isConnected === false) throw new Error("No connection found");
    else return true;
}

// authenticates provided credentials and returns a connection instance to use. 
export async function authenticate(connectionOptions: SftpClient.ConnectOptions): Promise<SftpClient>
{
    const sftpInst = new SftpClient()

    console.log("Connecting to SFTP Server")
    await sftpInst.connect(connectionOptions);
    console.log("Connected Successfully!")

    return sftpInst;
}

// retrieves file by sftp file path and saves retrieved file to specified destination
export async function getFile(connInst: SftpClient, remoteFilePath: string, destination: string) 
{
    await checkConnection(connInst);

    const fileExists = await connInst.exists(remoteFilePath);
    
    if(fileExists === false) throw new Error("File not found");

    return await connInst.get(remoteFilePath, destination)
}

// uploads file by either buffer data or file path. file can be renamed as well as which sftp directory to save to
export async function uploadFile(connInst: SftpClient, data: Buffer | string , remoteDirPath: string, fileName: string)
{
    await checkConnection(connInst);

    await connInst.mkdir(remoteDirPath, true);

    const result: string = await connInst.put(data, path.join(remoteDirPath, fileName));
    console.log(`Successfully uploaded: ${result}`);
}