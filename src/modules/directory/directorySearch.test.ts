import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { accentInsensitive, categoriesFor, normalizeText, searchWords } from './directorySearch.js';

describe('búsqueda del directorio', () => {
    it('quita acentos, mayúsculas, palabras vacías y repetidas', () => {
        assert.equal(normalizeText('  Clínica   RUÍZ '), 'clinica ruiz');
        assert.deepEqual(searchWords('Dentista en Guadalajara de Jalisco'), ['dentista', 'guadalajara', 'jalisco']);
        assert.deepEqual(searchWords('uñas uñas'), ['unas']);
        assert.deepEqual(searchWords('a b de'), []);
    });

    it('limita a 5 palabras y descarta símbolos', () => {
        assert.deepEqual(searchWords('uno dos tres cuatro cinco seis'), ['uno', 'dos', 'tres', 'cuatro', 'cinco']);
        assert.deepEqual(searchWords('.* (a+)+ $where'), ['where']);
    });

    it('la expresión encuentra el texto con o sin acentos', () => {
        const pattern = accentInsensitive('clinica');
        assert.ok(pattern.test('Clínica Ruíz'));
        assert.ok(pattern.test('CLINICA'));
        assert.ok(accentInsensitive('pena').test('Peña'));
        assert.ok(!accentInsensitive('clinica').test('cl.nica'));
    });

    it('reconoce categorías por nombre y sinónimos', () => {
        assert.ok(categoriesFor('barbero').includes('barberia'));
        assert.ok(categoriesFor('homeopata').includes('homeopatia'));
        assert.deepEqual(categoriesFor('zz'), []);
    });
});
