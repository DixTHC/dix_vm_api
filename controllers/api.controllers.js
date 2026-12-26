
const si = require('systeminformation');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

class ApiController {

    async getInfo(req, res) {
        try {
            const [cpu, cpuLoad, memory, disks] = await Promise.all([
                si.cpu(),
                si.currentLoad(),
                si.mem(),
                si.fsSize()
            ]);

            const disk = disks.find(d => d.mount === '/') || disks[0];

            res.status(200).json({
                status: 'success',
                timestamp: new Date().toISOString(),

                cpu: {
                    manufacturer: cpu.manufacturer,
                    brand: cpu.brand,
                    cores: cpu.cores,
                    physicalCores: cpu.physicalCores,
                    usage: Number(cpuLoad.currentLoad.toFixed(2))
                },

                ram: {
                    total: memory.total,
                    used: memory.used,
                    free: memory.available,
                    usage: Number(
                        ((memory.used / memory.total) * 100).toFixed(2)
                    )
                },

                disk: disk ? {
                    filesystem: disk.fs,
                    mount: disk.mount,
                    total: disk.size,
                    used: disk.used,
                    available: disk.available,
                    usage: disk.use
                } : null
            });

        } catch (error) {
            console.error('Erro ao coletar informações:', error);

            res.status(500).json({
                status: 'error',
                message: 'Falha ao coletar informações da VM.'
            });
        }
    }

    async getGpu(req, res) {
        try {
            const graphics = await si.graphics();

            // Identificação de GPUs pelo sistema
            const controllers = graphics.controllers || [];

            // Tentar coletar dados detalhados via NVIDIA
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
                // NVIDIA não disponível: utilizar informações do sistema
            }

            // Fallback para GPUs identificadas pelo sistema
            if (controllers.length > 0) {
                return res.status(200).json({
                    status: 'success',
                    exists: true,
                    count: controllers.length,
                    gpus: controllers.map((gpu, index) => ({
                        id: index,
                        vendor: gpu.vendor || 'Desconhecido',
                        name: gpu.model || 'GPU não identificada',
                        bus: gpu.bus || null,
                        vram: gpu.vram || null,
                        driver: gpu.driverVersion || null
                    }))
                });
            }

            // Nenhuma GPU encontrada
            return res.status(200).json({
                status: 'success',
                exists: false,
                count: 0,
                gpus: [],
                message: 'Nenhuma GPU detectada na VM.'
            });

        } catch (error) {
            console.error('Erro ao verificar GPU:', error);

            return res.status(500).json({
                status: 'error',
                message: 'Falha ao verificar GPU da VM.'
            });
        }
    }
}

module.exports = new ApiController();
