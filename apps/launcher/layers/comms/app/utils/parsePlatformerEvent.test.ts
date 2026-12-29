import { it, describe, expect } from 'vitest';

import type { MethodName } from '../types';
import { parsePlatformerEvent } from './parsePlatformerEvent';

it('should return undefined if value is not an object', () => {
  expect(parsePlatformerEvent(null)).toMatchObject({ data: undefined, ok: true });
  expect(parsePlatformerEvent('')).toMatchObject({ data: undefined, ok: true });
  expect(parsePlatformerEvent(123)).toMatchObject({ data: undefined, ok: true });
});

it('should return undefined if value contains "event" field missing "platformer:" prefix', () => {
  expect(parsePlatformerEvent({})).toMatchObject({ data: undefined, ok: true });
  expect(parsePlatformerEvent({ event: 'platformer' })).toMatchObject({ data: undefined, ok: true });
});

it('should return unknown-method error if passed method is unknown', () => {
  expect(parsePlatformerEvent({ event: 'platformer:getMoney', requestId: '1' })).toMatchObject({
    error: {
      kind: 'unknown-method',
      name: 'platformer:getMoney',
      requestId: '1',
    },
    ok: false,
  });
});

it('should return request-id-missing error if request id is missing', () => {
  expect(parsePlatformerEvent({ event: 'platformer:setLocation' })).toMatchObject({
    error: { kind: 'request-id-missing' },
    ok: false,
  });
});

describe('testing params malformed error', () => {
  describe.each([
    {
      cases: [
        {
          issues: [{
            message: 'Invalid key: Expected "params" but received undefined',
          }],
          params: { name: 'getUsers' },
          title: 'params omitted',
        },
        {
          issues: [{ message: 'Invalid key: Expected "name" but received undefined' }],
          params: { params: '' },
          title: 'name omitted',
        },
        {
          issues: [
            { message: 'Invalid key: Expected "name" but received undefined' },
            { message: 'Invalid key: Expected "params" but received undefined' },
          ],
          params: {},
          title: 'name and params omitted',
        },
        {
          issues: [{ message: 'Invalid key: Expected never but received "somethingElse"' }],
          params: {
            name: 'getUsers',
            params: {},
            somethingElse: 'Wow',
          },
          title: 'additional param',
        },
      ],
      name: 'platformer:callAppFunction',
    },
  ] as {
    name: MethodName;
    cases: {
      title: string;
      params: unknown;
      issues: { message: string }[];
    }[];
  }[])('$name', ({ cases, name }) => {
    it.each(cases)('$title', ({ issues, params }) => {
      expect(parsePlatformerEvent({ event: name, params, requestId: '1' })).toMatchObject({
        error: {
          error: expect.objectContaining({
            issues: issues.map(issue => expect.objectContaining(issue)),
          }),
          kind: 'params-malformed',
          requestId: '1',
        },
        ok: false,
      });
    });
  });
});

describe('testing correct data', () => {
  it.each([
    {
      name: 'platformer:callAppFunction',
      params: { name: 'getUsers', params: {} },
    },
  ])('$name', ({ name, params }) => {
    expect(parsePlatformerEvent({ event: name, params, requestId: '1' })).toMatchObject({
      data: {
        event: name,
        params,
        requestId: '1',
      },
      ok: true,
    });
  });
});
