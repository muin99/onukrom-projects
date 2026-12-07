import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { databaseConflict, Input, integer, string } from '../input.js';
import { Facility } from './facility.entity.js';

export const DEFAULT_FACILITY = 'futsal';
const sports = ['futsal', 'badminton', 'swimming', 'cricket', 'gym', 'billiards', 'other'];
const catalog = [
  { slug: 'futsal', name: 'Indoor Futsal', sport: 'futsal', description: 'Bring your team for a match on the covered football turf.', duration: 90 },
  { slug: 'badminton', name: 'Badminton', sport: 'badminton', description: 'Reserve an indoor court for singles, doubles, or practice.', duration: 60 },
  { slug: 'swimming', name: 'Swimming Pool', sport: 'swimming', description: 'Find a session for your next swim at the indoor pool.', duration: 60 },
  { slug: 'cricket', name: 'Cricket Nets', sport: 'cricket', description: 'Work on your batting and bowling with a dedicated practice session.', duration: 60 },
  { slug: 'gym', name: 'Express Gym', sport: 'gym', description: 'Ask Metroplex about training access and available options.', bookable: false },
  { slug: 'billiards', name: '8-Ball Pool', sport: 'billiards', description: 'Get in touch about table availability and a game of 8-ball.', bookable: false },
];

function slugValue(value: unknown) {
  const slug = string(value, 'Facility slug', 45).toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new BadRequestException('Use letters, numbers, and single hyphens in the facility slug.');
  return slug;
}

@Injectable()
export class FacilitiesService {
  constructor(private readonly db: DataSource) {}

  async initialize() {
    await this.db.getRepository(Facility).createQueryBuilder().insert().values(catalog).orIgnore().execute();
  }

  async list(admin = false) {
    const facilities = await this.db.getRepository(Facility).find({
      where: admin ? {} : { visible: true }, order: { name: 'ASC' },
    });
    return admin ? facilities : facilities.map(({ slug, name, description, sport, bookable }) => ({ slug, name, description, sport, bookable }));
  }

  async get(value: unknown = DEFAULT_FACILITY, manager: EntityManager = this.db.manager, booking = false, lock?: 'pessimistic_read' | 'pessimistic_write') {
    const slug = slugValue(value);
    const facility = await manager.getRepository(Facility).findOne({ where: { slug }, lock: lock ? { mode: lock } : undefined });
    if (!facility || (booking && (!facility.visible || !facility.bookable))) throw new NotFoundException('This facility is unavailable for online booking.');
    return facility;
  }

  async save(body: Input, routeSlug?: string) {
    const sport = string(body?.sport, 'Sport', 20);
    if (!sports.includes(sport)) throw new BadRequestException('Choose a facility category.');
    if (typeof body.bookable !== 'boolean' || typeof body.visible !== 'boolean') throw new BadRequestException('Set facility visibility and booking availability.');
    const price = body.price == null ? null : integer(body.price, 'Base price', 1, 1000000);
    const advance = body.advance == null ? null : integer(body.advance, 'Advance', 1, price ?? 1000000);
    const data = {
      sport, price, advance, bookable: body.bookable, visible: body.visible,
      name: string(body.name, 'Facility name', 80), description: string(body.description, 'Description', 320),
      duration: body.duration == null ? null : integer(body.duration, 'Duration', 15, 480),
    };
    const repository = this.db.getRepository(Facility);
    if (routeSlug !== undefined) {
      if (!(await repository.update(slugValue(routeSlug), data)).affected) throw new NotFoundException('Facility was not found.');
      return { updated: true };
    }
    try {
      await repository.insert({ ...data, slug: slugValue(body.slug) });
      return { created: true };
    } catch (error) {
      databaseConflict(error, '23505', 'A facility with this slug already exists.');
    }
  }
}
