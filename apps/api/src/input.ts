import { BadRequestException, ConflictException } from '@nestjs/common';

export type Input = Record<string, unknown>;

export function string(value: unknown, label: string, max = 100, min = 1) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
    throw new BadRequestException(label + ' must contain ' + min + '–' + max + ' characters.');
  }
  return value.trim();
}

export function integer(value: unknown, label: string, min: number, max: number) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new BadRequestException(label + ' must be between ' + min + ' and ' + max + '.');
  }
  return value;
}

export function date(value: unknown) {
  const day = string(value, 'Date', 10, 10);
  const stamp = new Date(day + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(+stamp) || stamp.toISOString().slice(0, 10) !== day) {
    throw new BadRequestException('Use a valid calendar date.');
  }
  return day;
}

export function time(value: unknown) {
  const clock = string(value, 'Time', 5, 5);
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)) throw new BadRequestException('Use a valid 24-hour time.');
  const [hour, minute] = clock.split(':').map(Number);
  return hour * 60 + minute;
}

export function phone(value: unknown) {
  const number = string(value, 'Mobile number', 20).replace(/[\s-]/g, '');
  if (!/^\+?\d{8,15}$/.test(number)) throw new BadRequestException('Enter a valid mobile number.');
  return number;
}

export function uuid(value: unknown) {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw new BadRequestException('Invalid ID.');
  }
  return value;
}

export function databaseConflict(error: unknown, code: string, message: string): never {
  if ((error as { code?: string } | null)?.code === code) throw new ConflictException(message);
  throw error;
}

