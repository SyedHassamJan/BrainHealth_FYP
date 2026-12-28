import { useIntroStore } from '../introStore';

const store = () => useIntroStore.getState();
const empty = { name: '', age: null, interests: [] };

beforeEach(() => useIntroStore.setState({ draft: empty, interestsByUser: {} }));

it('signing in keeps the interests for that account only and drops name and age', () => {
  store().setDraft({ name: 'Sam', age: '18 to 24' });
  store().toggleInterest('music');
  store().claim('a');
  expect(store().draft).toEqual(empty);
  expect(store().interestsByUser).toEqual({ a: ['music'] });
});

it('someone who skipped the questions keeps the interests they chose before', () => {
  useIntroStore.setState({ interestsByUser: { a: ['music'] } });
  store().claim('a');
  expect(store().interestsByUser).toEqual({ a: ['music'] });
});

it('tapping an interest twice removes it', () => {
  store().toggleInterest('music');
  store().toggleInterest('music');
  expect(store().draft.interests).toEqual([]);
});

it('forget removes one account and leaves the others', () => {
  useIntroStore.setState({ interestsByUser: { a: ['music'], b: ['games'] } });
  store().forget('a');
  expect(store().interestsByUser).toEqual({ b: ['games'] });
});
