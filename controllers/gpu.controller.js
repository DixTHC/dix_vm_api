
const si = require('systeminformation');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

class GpuController {

    async getGpu(req, res) {
        try {
            const graphics = await si.graphics();
            const controllers = graphics.controllers || [];

            // NVIDIA: informações detalhadas
            try {
                const { stdout } = await execFileAsync('nvidia-smi', [
                    '--query-gpu=name,memory.total,memory.used,utilization.gpu,temperature.gpu,driver_version',
                    '--format=csv,noheader,nounits'
                ], { timeout: 5000 });

                const gpus = stdout.trim().split('\n')
                    .filter(Boolean)
                    .map((line, index) => {
                        const [
                            name,
                            memoryTotal,
                            memoryUsed,
                            utilization,
                            temperature,
                            driver
                        ] = line.split(',').map(v => v.trim());

                        return {
                            id: index,
                            vendor: 'NVIDIA',
                            name,
                            memory: {
                                total: Number(memoryTotal),
                                used: Number(memoryUsed),
                                unit: 'MB'
                            },
                            usage: Number(utilization),
                            temperature: Number(temperature),
                            driver
                        };
                    });

                return res.status(200).json({
                    status: 'success',
                    exists: gpus.length > 0,
                    count: gpus.length,
                    gpus
                });

            } catch (error) {
                // Continua para o fallback.
            }

            // Fallback: GPUs identificadas pelo sistema
            if (controllers.length > 0) {
                const gpus = controllers.map((gpu, index) => ({
                    id: index,
                    vendor: gpu.vendor || 'Desconhecido',
                    name: gpu.model || 'GPU não identificada',
                    bus: gpu.bus || null,
                    vram: gpu.vram || null,
                    driver: gpu.driverVersion || null
                }));

                return res.status(200).json({
                    status: 'success',
                    exists: true,
                    count: gpus.length,
                    gpus
                });
            }

            return res.status(200).json({
                status: 'success',
                exists: false,
                count: 0,
                gpus: [],
                message: 'Nenhuma GPU detectada na VM.'
            });

        } catch (error) {
            console.error('[GPU] Erro:', error);

            return res.status(500).json({
                status: 'error',
                message: 'Falha ao verificar GPU da VM.'
            });
        }
    }
}

module.exports = new GpuController();
