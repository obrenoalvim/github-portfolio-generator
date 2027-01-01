import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../lib/portfolio.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  listProjects,
  parseConfig,
  pickFeatured,
  toJsonLd,
  toLinkedinUrl,
  isUsername,
  toReadableColor,
  toUsername,
  toWebUrl,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);

const repo = (name, stars = 0, extra = {}) => ({
  name,
  stargazers_count: stars,
  is_template: false,
  fork: false,
  ...extra,
});
const names = (repos) => repos.map((item) => item.name);

test('a profile text cannot close the JSON-LD script tag', () => {
  const data = { description: '</script><script>alert(1)</script>' };
  assert.ok(!toJsonLd(data).includes('<'));
  assert.deepEqual(JSON.parse(toJsonLd(data)), data);
});

test('site addresses without a protocol become full links', () => {
  assert.equal(toWebUrl('example.com'), 'https://example.com/');
  assert.equal(toWebUrl('example.com/me'), 'https://example.com/me');
  assert.equal(toWebUrl('http://example.com'), 'http://example.com/');
  assert.equal(toWebUrl(''), undefined);
  assert.equal(toWebUrl(null), undefined);
});

test('script addresses never become links', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,x', ' javascript:alert(1)//a.b']) {
    const url = toWebUrl(value);
    assert.ok(url === undefined || url.startsWith('https://'), `${value} -> ${url}`);
  }
});

test('LinkedIn accepts a handle or the whole address', () => {
  assert.equal(toLinkedinUrl('octocat'), 'https://linkedin.com/in/octocat');
  assert.equal(
    toLinkedinUrl('https://www.linkedin.com/in/octocat'),
    'https://www.linkedin.com/in/octocat'
  );
  assert.equal(toLinkedinUrl('linkedin.com/in/octocat'), 'https://linkedin.com/in/octocat');
  assert.equal(toLinkedinUrl(undefined), undefined);
});

test('the home field accepts a username, a mention or a profile address', () => {
  for (const value of [
    'octocat',
    ' octocat ',
    '@octocat',
    'github.com/octocat',
    'https://github.com/octocat/',
    'https://www.github.com/octocat?tab=repositories',
  ]) {
    assert.equal(toUsername(value), 'octocat');
  }
});

test('usernames have letters, numbers and hyphens, up to 39 characters, old accounts included', () => {
  for (const value of ['octocat', 'a-b', 'a'.repeat(39), 'name_company', 'old-', 'a--b']) {
    assert.equal(isUsername(value), true, value);
  }
  for (const value of ['', '-a', 'a'.repeat(40), 'a b', 'favicon.ico']) {
    assert.equal(isUsername(value), false, value);
  }
});

test('projects leave out config, readme, the profile repo and forks, templates last', () => {
  const repos = [
    repo('config'),
    repo('README'),
    repo('Octocat'),
    repo('my-fork', 50, { fork: true }),
    repo('template', 90, { is_template: true }),
    repo('small', 1),
    repo('big', 10),
  ];
  assert.deepEqual(names(listProjects(repos, 'octocat')), ['big', 'small', 'template']);
});

test('a real fork is left out even without "fork" in its name', () => {
  const repos = [repo('hydra', 500, { fork: true }), repo('mine', 1)];
  assert.deepEqual(names(listProjects(repos, 'octocat')), ['mine']);
});

test('an original repo with "fork" in its name stays', () => {
  const repos = [repo('forklift', 3)];
  assert.deepEqual(names(listProjects(repos, 'octocat')), ['forklift']);
});

test('a fork listed in featured still shows', () => {
  const repos = [repo('hydra', 500, { fork: true }), repo('mine', 1)];
  const projects = listProjects(repos, 'octocat');
  assert.deepEqual(names(pickFeatured(repos, projects, ['hydra'])), ['hydra']);
});

test('featured repos follow the order of the config and may include any repo', () => {
  const repos = [repo('a', 10), repo('b', 5), repo('my-fork', 1, { fork: true })];
  const projects = listProjects(repos, 'octocat');
  assert.deepEqual(names(pickFeatured(repos, projects, ['my-fork', 'b', 'gone', 'b'])), [
    'my-fork',
    'b',
  ]);
  assert.deepEqual(names(pickFeatured(repos, projects, undefined)), ['a', 'b']);
});

test('a config with wrong types never breaks the page', () => {
  for (const raw of [null, [], 'text', { sections: null }, { sections: { skills: 'React' } }]) {
    assert.deepEqual(parseConfig(raw).experience, []);
    assert.equal(parseConfig(raw).skills, undefined);
  }
  const config = parseConfig({
    sections: { skills: ['React', { name: 'x' }, 3], experience: [null, { title: 'Dev' }] },
  });
  assert.deepEqual(config.skills, ['React']);
  assert.equal(config.experience.length, 1);
});

test('dark theme colors are lightened until they can be read, others stay', () => {
  assert.notEqual(toReadableColor('#003a45'), '#003a45');
  assert.notEqual(toReadableColor('#000'), '#000');
  assert.equal(toReadableColor('#a78bfa'), '#a78bfa');
  assert.equal(toReadableColor('tomato'), 'tomato');
});
