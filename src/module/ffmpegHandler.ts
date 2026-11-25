import { spawn } from "node:child_process";
import path from "node:path";
import { styleText } from "node:util";



export async function startFfmpeg (pathToFile: string, cutScene: number[]) {

  const endFolder = path.parse(pathToFile).dir
  
  const command = [
    '-i', pathToFile,
    '-map', '0',
    '-f', 'segment',
    '-segment_times', cutScene.join(','),
    '-reset_timestamps', '1',
    '-c:v', 'libx264',
    '-crf', '20',
    '-preset', 'veryfast',
    '-c:a', 'aac',
    '-b:a', '192k',
    path.join(endFolder, 'part_%03d.mp4')
  ]
  
  return new Promise((resolve, reject) => {

    
    const convert = spawn('ffmpeg', command)

    convert.stdout.on('data', (data) => {
      console.log('stdout ', data)
    }).setEncoding('utf8')

    convert.stderr.on('data', (data) => {
      console.log('stderr ', data)
    }).setEncoding('utf8')


    convert.on('close', () => {
      resolve(`ffmpeg conver is done`)
    })


    convert.on('error', (error) => {
      console.error(styleText('red', `error conver file ${(error instanceof Error) ? error.message : error}`))
      reject((error instanceof Error) ? error.message : error)
    })


  })

}
