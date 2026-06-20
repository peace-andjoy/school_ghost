import { case1 } from './case1.js';
import { case2 } from './case2.js';
import { case3 } from './case3.js';
import { case4 } from './case4.js';

export const allCases = [case1, case2, case3, case4];

export function getCaseById(id) {
  return allCases.find(c => c.id === id);
}
