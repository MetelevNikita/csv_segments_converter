import { styleText } from "node:util";
import { Worker } from "worker_threads";
import { access, readdir } from "node:fs/promises";
import path from "path";

//

import { qusetionInstance } from "./readline/questionInstance.js";

// worker instance

async function workerInstance(pathToWorker: string, dataOnWorker: any) {
  return await new Promise((resolve, reject) => {
    const worker = new Worker(new URL(pathToWorker, import.meta.url), {
      workerData: dataOnWorker,
    });

    worker.on("message", (data) => resolve(data));
    worker.on("error", (err: unknown) => reject(err));
    worker.on("exit", () => {
      console.log("Worker is Done");
    });
  });
}

// main program

async function main() {
  console.log(styleText(["bold", "green"], "Program Start"));

  let folderVideo = (await qusetionInstance("insert folder video")) as string;

  // read dir

  try {
    await access(folderVideo);
  } catch (error: unknown) {
    console.error(
      styleText(
        `red`,
        `ERROR DIR IS NOT DEIFINED ${error instanceof Error ? error.message : error}`,
      ),
    );
    process.exit(1);
  }

  const dirVideo = await readdir(path.join(folderVideo), { withFileTypes: true });
  const folderVideoList = dirVideo
    .filter((item) => item.name !== ".DS_Store")
    .map((item) => path.join(item.parentPath, item.name));

  // FFprobe video
  

  let folderCsv = await qusetionInstance('insert folder CSV')
  console.log(folderCsv)


  for (let item of folderVideoList) {
    
    if (path.parse(item).ext !== ".csv") {
      try {
        const probe = await workerInstance("./workers/FFprobeWorker.ts", item);
        console.log(styleText(['green', 'italic'], 'video is correct probe'))
        console.log(probe)
      } catch (error: unknown) {
        console.error(styleText('red', `Error probe video file ${item}`))
        return
      }
    }


    try {
       await workerInstance('./workers/FFmpegWorker.ts', {
        csvFolder: folderCsv,
        file: item
      })
    } catch (error: unknown) {
      console.error(styleText('red', `error start Ffmpeg worker ${(error instanceof Error) ? error.message : error}`))
      process.exit(1)
    }

  }

}

main().catch((err: unknown) => {
  console.error(
    styleText(
      "red",
      `ERROR START PROGRAM ${err instanceof Error ? err.message : err}`,
    ),
  );

  process.exit(1);
});
