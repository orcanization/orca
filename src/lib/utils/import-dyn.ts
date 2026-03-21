import fs from "fs"
import path from "path"

export default function importDyn(relativePath: string) {
    const filePath = path.join(process.cwd(), relativePath)
    const code = fs.readFileSync(filePath, "utf-8")

    const module = {exports: {}}
    const func = new Function("module", "exports", code)
    func(module, module.exports)

    return module.exports
}