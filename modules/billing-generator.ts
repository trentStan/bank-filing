import path from "path";
import fs from "fs";
import csvWriter from 'csv-writer'

const createObjectCsvWriter = csvWriter.createObjectCsvWriter;

type createdFileInfo = 
{
  fileName: string;
  filePath: string;
  fileType: string;
}

// Helper to generate random items from an array
function getRandomItem(arr: Array<string>) { return arr[Math.floor(Math.random() * arr.length)]; }

// Helper to generate a random number within a range
function getRandomAmount(min: number, max: number) { return (Math.random() * (max - min) + min).toFixed(2); }

// Helper to generate a random mock bank account number (9-12 digits)
function getRandomAccount() { return Math.floor(100000000 + Math.random() * 900000000).toString(); }

// Helper to generate a random 9-digit routing number
function getRandomRouting() { return Math.floor(100000000 + Math.random() * 900000000).toString(); }

async function generateBillingFile(numRecords: number = 50, argFilePath: string) : Promise<createdFileInfo> {

  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const day = String(date.getDate()).padStart(2, '0');

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  const formattedDate = `${year}${month}${day}_${hours}${minutes}${seconds}`;
  const fileName: string = `bank_billing_${formattedDate}.csv`;
  const filePath: string = path.join(argFilePath, fileName);

  fs.mkdirSync(argFilePath, {recursive: true })

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: 'transactionId', title: 'TRANSACTION_ID' },
      { id: 'accountNumber', title: 'ACCOUNT_NUMBER' },
      { id: 'routingNumber', title: 'ROUTING_NUMBER' },
      { id: 'customerName', title: 'CUSTOMER_NAME' },
      { id: 'amount', title: 'AMOUNT_USD' },
      { id: 'type', title: 'TX_TYPE' },
      { id: 'status', title: 'STATUS' },
      { id: 'timestamp', title: 'TIMESTAMP' }
    ]
  });

  const firstNames: Array<string> = ['Alice', 'Bob', 'Charlie', 'Diana', 'Evan', 'Fiona', 'George', 'Hannah'];
  const lastNames: Array<string> = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
  const types: Array<string> = ['DEBIT', 'CREDIT', 'ACH_DIRECT_DEBIT'];
  const statuses: Array<string> = ['PENDING', 'SUCCESS', 'FAILED'];

  const records = [];

  for (let i = 1; i <= numRecords; i++) {
    records.push({
      transactionId: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      accountNumber: getRandomAccount(),
      routingNumber: getRandomRouting(),
      customerName: `${getRandomItem(firstNames)} ${getRandomItem(lastNames)}`,
      amount: getRandomAmount(10.00, 1500.00),
      type: getRandomItem(types),
      status: getRandomItem(statuses),
      timestamp: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString()
    });
  }

  await csvWriter.writeRecords(records);
  console.log(`Bank billing file successfully generated at:\n${filePath}`);
  return {
    fileName: fileName,
    filePath: filePath,
    fileType: "csv"
  };
}

export default generateBillingFile;