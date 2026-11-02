import {parse as parseCsv} from "csv-parse/sync"

export function fileValidation(buffer: Buffer): "json" | "csv"
{
    const content: string = buffer.toString().trim();

    // check for json
    if (content.startsWith("{") || content.startsWith("["))
    {
        try 
        {
            JSON.parse(content)
            return "json"; 
        } 
        catch (error) 
        {
            throw new Error('File content validation failed: Malformed JSON structure.');
        }
    }

    // if not JSON, then check for CSV

    try 
    {
        parseCsv(content, {
            bom: true,
            skip_empty_lines: true 
        });
        return "csv";
    } 
    catch
    {
        throw new Error(`File content validation failed: Not a valid JSON or text-based CSV layout.`);
    }

}