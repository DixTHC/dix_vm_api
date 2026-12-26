
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

class DepController {

    async checkDependency(candidates, args = ['--version']) {
        for (const executable of candidates) {
            try {
                const { stdout, stderr } = await execFileAsync(
                    executable,
                    args,
                    {
                        timeout: 5000,
                        maxBuffer: 1024 * 1024
                    }
                );

                const version = (stdout || stderr).trim();

                return {
                    installed: true,
                    executable,
                    version: version.split('\n')[0] || 'Versão não informada'
                };

            } catch (error) {
                // Tenta o próximo executável.
            }
        }

        return {
            installed: false,
            executable: null,
            version: null
        };
    }

    async getDependencies(req, res) {
        try {
            const dependencies = {
                python: await this.checkDependency([
                    'python3',
                    'python'
                ]),

                pip: await this.checkDependency([
                    'pip3',
                    'pip'
                ]),

                node: await this.checkDependency([
                    'node'
                ]),

                npm: await this.checkDependency([
                    'npm'
                ]),

                llama_server: await this.checkDependency([
                    'llama-server'
                ]),

                huggingface_cli: await this.checkDependency([
                    'hf',
                    'huggingface-cli'
                ]),

                huggingface_hub: await this.checkDependency([
                    'python3',
                    'python'
                ], [
                    '-c',
                    'import huggingface_hub; print(huggingface_hub.__version__)'
                ])
            };

            const installed = Object.values(dependencies)
                .filter(dep => dep.installed).length;

            const total = Object.keys(dependencies).length;

            return res.status(200).json({
                status: 'success',
                timestamp: new Date().toISOString(),

                summary: {
                    total,
                    installed,
                    missing: total - installed
                },

                dependencies
            });

        } catch (error) {
            console.error('[DEP] Erro:', error);

            return res.status(500).json({
                status: 'error',
                message: 'Falha ao verificar dependências.'
            });
        }
    }
}

module.exports = new DepController();
