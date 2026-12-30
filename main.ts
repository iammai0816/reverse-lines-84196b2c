const fs = require("node:fs");

function reverseLines(input) {
  if (input.length === 0) return input;
  const text = input.toString("utf8");
  const lines = text.split("\n");
  if (text.endsWith("\n")) lines.pop();
  lines.reverse();
  return Buffer.from(lines.join("\n") + "\n", "utf8");
}

function main() {
  const arg = process.argv[2];
  if (arg) {
    fs.writeSync(1, reverseLines(fs.readFileSync(arg)));
    return;
  }
  const name = fs.readdirSync("/input").find((entry) => entry.endsWith(".in"));
  const id = name.slice(0, -3);
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync("/output/" + id + ".out", reverseLines(fs.readFileSync("/input/" + name)));
}

main();
