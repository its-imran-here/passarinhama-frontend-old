import assert from 'node:assert/strict';
import test from 'node:test';

const { authDestination } = await import('../src/utils/authDestination');
const { canAccessPath } = await import('../src/utils/navigation');
const { isChunkLoadError } = await import('../src/utils/chunkReload');

const actor = (features: string[], extra = {}): any => ({
  id: 'member', email: 'member@example.test', role: 'membre', status: 'active',
  is_deleted: false, is_superuser: false,
  permissions: features.map((feature) => ({ feature, can_view: true })),
  user_permissions: [], ...extra,
});

test('account switch: Technicopro-only member is not returned to the previous admin page', () => {
  const technicoproOnly = actor(['technicopro']);
  assert.equal(authDestination({ pathname: '/admin' }, technicoproOnly), '/technicopro');
  assert.equal(authDestination({ pathname: '/articles' }, technicoproOnly), '/technicopro');
  assert.equal(authDestination({ pathname: '/' }, technicoproOnly), '/technicopro');
  assert.equal(authDestination({ pathname: '/technicopro/category/cvc' }, technicoproOnly), '/technicopro/category/cvc');
  assert.equal(authDestination({ pathname: '/profile' }, technicoproOnly), '/profile');
  assert.equal(authDestination({ pathname: '/search', search: '?q=test' }, technicoproOnly), '/search?q=test');
});

test('allowed return paths are preserved for members and admins', () => {
  const member = actor(['article', 'forum']);
  assert.equal(authDestination({ pathname: '/articles', search: '?page=2' }, member), '/articles?page=2');
  assert.equal(authDestination({ pathname: '/admin' }, actor([], { is_superuser: true })), '/admin');
  assert.equal(authDestination({ pathname: '/documents/folder/1' }, member), '/');
  assert.equal(authDestination(undefined, actor(['technicopro'])), '/technicopro');
  assert.equal(authDestination({ pathname: '/admin' }, actor(['technicopro'], { status: 'suspended' })), '/');
});

test('canAccessPath mirrors module permissions', () => {
  const member = actor(['event', 'user']);
  assert.equal(canAccessPath(member, '/agenda/123'), true);
  assert.equal(canAccessPath(member, '/events'), true);
  assert.equal(canAccessPath(member, '/directory'), true);
  assert.equal(canAccessPath(member, '/forums'), false);
  assert.equal(canAccessPath(member, '/unknown'), false);
  assert.equal(canAccessPath(null, '/technicopro'), false);
});

test('stale chunk errors are detected for the one-time reload', () => {
  assert.equal(isChunkLoadError(new Error('Failed to fetch dynamically imported module: https://archicopro.cloud/assets/Home-abc.js')), true);
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true);
  assert.equal(isChunkLoadError(Object.assign(new Error('Loading chunk 42 failed.'), { name: 'ChunkLoadError' })), true);
  assert.equal(isChunkLoadError(new Error('Page loading timed out')), false);
  assert.equal(isChunkLoadError(new Error('Network request failed')), false);
  assert.equal(isChunkLoadError(undefined), false);
});
