import RedisService from "./redisService";

export default class ParamService {
  constructor(private readonly redis: RedisService) {}

  async getDevice(deviceType: string) {
    const existing = await this.redis.getJSON(`device:${deviceType}`);

    if (existing) {
        console.log('cached', existing);
        return existing;
    }

    const device = {
        specs: 'wow',
        color: 'grey',
        type: 'iphone'
    };

    console.log('not cached, caching...', deviceType, existing)

    await this.redis.setJSON('device:iphone', device);

    return device;
  }

  async cacheParams (eventName: string, body: any) {
    switch (eventName) {
        case ('DEVICE_UPDATED'): {
            if ('type' in body) {
                console.log('caching', body.type)
                await this.redis.setJSON(`device:${body.type}`, body);
            }
            break;
        }
        case ('DEVICE_REMOVED'): {
            if ('type' in body) {
                await this.redis.delete(`device:${body.type}`);
            }
            break;
        }
    }
  }
}