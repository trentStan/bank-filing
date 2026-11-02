# Bank-Filing Prototype

This is a filing system that receives, validates and securely saves a sensitive file to an SFTP server

## Installation

With npm installed, run `npm i` in the local git repo

## Usage
On the terminal in the local git repo:
```
npm start
```

### POST /generate-file
Generates CSV file
body:
`rowLimit` : sets how many rows the csv will generate. Default is 50;
Returns name of file that is generated.

### POST /upload
Generates CSV file
params:
`filename` : name of generated file you want to upload to SFTP Server;

### POST /retrieve-file
Generates CSV file
params:
`filename` : name of file you want to retrieve from the  SFTP Server;
