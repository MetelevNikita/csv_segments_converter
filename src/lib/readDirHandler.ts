import { access, readdir } from "node:fs/promises"; 
import path from "node:path";
import { styleText } from "node:util";


export async function readDirHandler (pathToFile: string): Promise<any> {
  try {
    await access(pathToFile)  
  } catch (error: unknown) {
    console.error(styleText('red', `Error access folder ${(error instanceof Error) ? error.message : error}`))
    return
  }
  

  try {
    const currentDir = await readdir(pathToFile, {withFileTypes: true})

    const resultDir = currentDir
    .filter((item: any) => item.name !== '.DS_Store')
    .map((item: any) => path.join(item.parentPath, item.name))


    return resultDir

  } catch (error) {
    console.error(styleText('red', `Error read folder ${(error instanceof Error) ? error.message : error}`))
    return
  }
}
