import csv from "csv-parser";
import { parentPort, workerData } from "node:worker_threads";
import path from "node:path";
import { createReadStream } from "node:fs";
import { styleText } from "node:util";

// lib

import { readDirHandler } from "../lib/readDirHandler.js";

// handdler

import { startFfmpeg } from "../module/ffmpegHandler.js";


function timecodeToSeconds(tc: any, fps = 25) {
  const [h, m, s, f] = tc.split(':').map(Number)
  return Math.ceil(h * 3600 + m * 60 + s + f / fps)
}

async function csvParser(pathToFile: any) {
  return await new Promise((resolve, reject) => {
    const dataCSV = createReadStream(pathToFile, { encoding: "utf8" }).pipe(
      csv({ separator: "\t" }),
    );

    let res = [] as any[];

    dataCSV.on("data", (data: string) => {
      res.push(data);
    });

    dataCSV.on("error", (error: unknown) => {
      console.error(
        styleText(
          "red",
          `ERROR read csv file ${error instanceof Error ? error.message : error}`,
        ),
      );
      reject(error instanceof Error ? error.message : error);
    });

    dataCSV.on("end", () => {
      resolve(res);
    });
  });
}

async function FFmpegWorker() {
  const { file, csvFolder } = workerData;
  const dir = await readDirHandler(csvFolder);

  const currentCsv = dir.find((item: string) => {
    return path.parse(item).name == path.parse(file).name;
  });


  if (!currentCsv) {
    console.log(styleText([`yellow`, 'bold'], `dont find csv from file ${file}`))
    return
  }

  console.log(styleText('yellow', `current find file, ${currentCsv}`));
  let dataCSV: any

  try {
   dataCSV = await csvParser(currentCsv)
  } catch (error: unknown) {
   console.error(styleText('red', 'Error csv parse file')) 
   return
  }


  const secMarkers = dataCSV.map((item: {In: string}) => {
    return timecodeToSeconds(item.In, 25)
  })

  console.log('DONE MARKERS ', secMarkers)

  await startFfmpeg(file, secMarkers)
  parentPort?.postMessage({ data: dataCSV });
}

FFmpegWorker();
