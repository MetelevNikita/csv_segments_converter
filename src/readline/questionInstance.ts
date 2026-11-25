import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { styleText } from "node:util";

const rl = createInterface({
  input: stdin,
  output: stdout,
});

export async function qusetionInstance(text: string) {
  try {
    if (!text || text.length < 1) {
      console.log(
        styleText(["italic", "yellow"], "Текст не может быть пустым"),
      );
      return await qusetionInstance(text);
    }

    const question = await rl.question(
      styleText(["green", "underline"], `${text}:`),
    );
    return question;
  } catch (error: unknown) {
    console.error(
      new Error(
        `dont create question instance ${error instanceof Error ? error.message : error}`,
      ),
    );
    return;
  }
}
