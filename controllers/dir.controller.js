
const fs = require('fs/promises');
const path = require('path');

class DirController {

    async getDir(req, res) {
        try {
            const requestedPath = req.query.path;

            if (!requestedPath) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Informe o caminho desejado.',
                    example: '/api/dir?path=/home/dixavado/api'
                });
            }

  

            const resolvedPath = path.resolve(requestedPath);

            // Verifica existência
            let realPath;

            try {
                realPath = await fs.realpath(resolvedPath);
            } catch (error) {
                if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
                    return res.status(404).json({
                        status: 'error',
                        exists: false,
                        path: requestedPath,
                        message: 'Caminho não encontrado.'
                    });
                }

                throw error;
            }

       

            const rootStats = await fs.stat(realPath);

            if (!rootStats.isDirectory()) {
                return res.status(400).json({
                    status: 'error',
                    message: 'O caminho informado não é um diretório.'
                });
            }

            // Leitura recursiva da estrutura
            const readDirectory = async (directory) => {
                const entries = await fs.readdir(directory, {
                    withFileTypes: true
                });

                const folders = [];
                const files = [];

                for (const entry of entries) {
                    const fullPath = path.join(directory, entry.name);

                    try {
                        const stats = await fs.lstat(fullPath);

                        const item = {
                            name: entry.name,
                            path: fullPath,
                            type: 'file',
                            size: stats.size,
                            modified: stats.mtime.toISOString()
                        };

                        if (stats.isSymbolicLink()) {
                            item.type = 'symlink';
                        } else if (stats.isDirectory()) {
                            item.type = 'directory';
                            item.children = await readDirectory(fullPath);
                        }

                        if (item.type === 'directory') {
                            folders.push(item);
                        } else {
                            files.push(item);
                        }

                    } catch (error) {
                        files.push({
                            name: entry.name,
                            path: fullPath,
                            type: 'error',
                            message: error.message
                        });
                    }
                }

                return [
                    ...folders.sort((a, b) =>
                        a.name.localeCompare(b.name)
                    ),
                    ...files.sort((a, b) =>
                        a.name.localeCompare(b.name)
                    )
                ];
            };

            const contents = await readDirectory(realPath);

            return res.status(200).json({
                status: 'success',
                exists: true,
                directory: {
                    name: path.basename(realPath),
                    path: realPath,
                    type: 'directory',
                    totalItems: contents.length,
                    contents
                },
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('[DIR] Erro:', error);

            return res.status(500).json({
                status: 'error',
                message: 'Falha ao consultar estrutura de diretórios.',
                details: error.message
            });
        }
    }
}

module.exports = new DirController();
