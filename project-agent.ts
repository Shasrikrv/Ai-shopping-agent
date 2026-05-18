import fs from "fs";
import path from "path";
import axios from "axios";

// 📂 File type
type ProjectFile = {
  path: string;
  content: string;
};

// 📂 Read project files
function readFiles(dir: string): ProjectFile[] {
  let results: ProjectFile[] = [];

  const ignoreFolders = ["node_modules", ".next", ".git"];

  const list = fs.readdirSync(dir);

  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!ignoreFolders.includes(file)) {
        results = results.concat(readFiles(filePath));
      }
    } else {
      if (
        file.endsWith(".ts") ||
        file.endsWith(".tsx") ||
        file.endsWith(".js")
      ) {
        const content = fs.readFileSync(filePath, "utf-8");

        results.push({
          path: filePath,
          content,
        });
      }
    }
  }

  return results;
}

// 🧠 Call local AI (Ollama)
async function askAI(prompt: string): Promise<string> {
  const res = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3",
    prompt,
    stream: false,
  });

  return res.data.response;
}

// 🎯 Main
async function run(): Promise<void> {
  const question = process.argv.slice(2).join(" ");

  if (!question) {
    console.log("❌ Ask something like:");
    console.log('npx ts-node project-agent.ts "Explain my agent.ts"');
    return;
  }

  console.log("📂 Reading your project...\n");

  const files = readFiles("./");

  // Limit size (IMPORTANT)
  const limitedFiles = files.slice(0, 20);

  const projectCode = limitedFiles
    .map((f) => `FILE: ${f.path}\n${f.content}`)
    .join("\n\n");

  const prompt = `
You are a senior software engineer.

Analyze this project and answer clearly.

Question:
${question}

Project Code:
${projectCode}
`;

  console.log("🧠 Thinking...\n");

  const response = await askAI(prompt);

  console.log("✅ AI Response:\n");
  console.log(response);
}

run();
