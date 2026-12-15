import assert from 'node:assert/strict';
import { calculer, ENTREES_DEFAUT, arrondiDizaine } from './calcul.ts';

const r = calculer(ENTREES_DEFAUT);
assert.equal(r.heuresSemaine, 5);
assert.equal(r.heuresAn, 225);
assert.equal(arrondiDizaine(r.valeurAn), 9640);
assert.equal(calculer({ ...ENTREES_DEFAUT, heuresParJour: 0 }).valeurAn, 0);
assert.equal(calculer({ ...ENTREES_DEFAUT, heuresSemaine: 0 }).heuresAn, 0);
console.log('calcul : 5 tests OK (5 h/sem, 225 h/an, ≈ 9 640 €)');
