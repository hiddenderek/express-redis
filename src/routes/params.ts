import { Router, Request, Response } from 'express';
import ServiceFactory from '../services/ServiceFactory';
import ParamService from '../services/paramService';

const router = Router();

router.get('/:deviceType', async (req: Request, res: Response) => {
    const deviceType = req.params.deviceType;
    const paramService = await ServiceFactory.CreateWithRedis(ParamService);
    const { data: device, error } = await paramService.getDevice(deviceType);

    if (error) {
      return res.status(error.code).json(error.message)
    }

    return res.json(device)
});

router.post('/cache/:eventName', async (req: Request, res: Response) => {
    const eventName = req.params.eventName;
    const paramService = await ServiceFactory.CreateWithRedis(ParamService);
    const { data: param, error } = await paramService.cacheParams(eventName, req.body);

    if (error) {
      return res.status(error.code).json(error.message)
    }

    return res.json(param)
});

export default router;
