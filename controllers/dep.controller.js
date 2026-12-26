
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
                    version: version.split('\n')[0]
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
                ])
            };

            const installed = Object.values(dependencies)
                .filter(dep => dep.installed).length;

            return res.status(200).json({
                status: 'success',
                timestamp: new Date().toISOString(),

                summary: {
                    total: Object.keys(dependencies).length,
                    installed,
                    missing: Object.keys(dependencies).length - installed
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
