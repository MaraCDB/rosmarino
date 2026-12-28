import { CUSTOMERS, RECIPES } from '../data.js';
import { findDishInReach } from '../rules.js';

/** The name of a customer inside a sentence. */
export const withArticle = (customerId) => `${customerId === 'ugo' ? 'il ' : ''}${CUSTOMERS[customerId].name}`;

const dishWithArticle = ({ article, name }) => article + name[0].toLowerCase() + name.slice(1);

/** Nonna Regina's hint for who is short of coins: a dish in reach for a customer other than the one of `skippedOrderId`, or an empty text. */
export function suggestDish(state, skippedOrderId) {
  const dish = findDishInReach(state, skippedOrderId);
  return dish ? `Intanto fai ${dishWithArticle(RECIPES[dish.recipeId])} per ${withArticle(dish.customer)}.` : '';
}
