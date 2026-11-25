import { spawn } from "node:child_process";
import { json } from "node:stream/consumers";
import { parentPort, workerData } from "node:worker_threads";

export async function FFprobeWorker(): Promise<any> {

  const command = [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_format",
    "-show_streams",
    workerData,
  ];

  const probeFile = spawn("ffprobe", command);

  let resProbe: any;

  try {
    resProbe = (await json(probeFile.stdout)) as Record<string, any>;
    parentPort?.postMessage({ probe: resProbe });
  } catch (error: unknown) {
    console.error(
      `ERROR READ FFROBE ${error instanceof Error ? error.message : error}`,
    );
    process.exit(1);
  }
}

FFprobeWorker();
