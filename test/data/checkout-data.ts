/**
 * Checkout shipping test data.
 *
 * A small generator keeps values out of the spec bodies and makes each run use
 * fresh, traceable data (the index is woven into the name) — useful when specs
 * run in parallel.
 */

export interface ShippingInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** A valid shipping payload. Pass a seed to vary the data across parallel specs. */
export function validShipping(seed = 1): ShippingInfo {
  return {
    firstName: `Hari${seed}`,
    lastName: 'Kannan',
    postalCode: 'M5V2T6',
  };
}

/**
 * Partial payloads used to exercise field-level validation.
 * Each entry leaves exactly one required field blank.
 */
export const INCOMPLETE_SHIPPING: Array<{ data: ShippingInfo; missingField: 'firstName' | 'lastName' | 'postalCode' }> = [
  { data: { firstName: '', lastName: 'Kannan', postalCode: 'M5V2T6' }, missingField: 'firstName' },
  { data: { firstName: 'Hari', lastName: '', postalCode: 'M5V2T6' }, missingField: 'lastName' },
  { data: { firstName: 'Hari', lastName: 'Kannan', postalCode: '' }, missingField: 'postalCode' },
];
