import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isSocialUrl, parseSocialUrl } from './socialLinks.js';

describe('parseSocialUrl', () => {
    it('acepta el enlace de la red correcta y lo deja con https', () => {
        assert.equal(
            parseSocialUrl('facebook', 'https://www.facebook.com/mi.negocio'),
            'https://www.facebook.com/mi.negocio'
        );
        assert.equal(
            parseSocialUrl('instagram', 'http://instagram.com/mi.negocio/'),
            'https://instagram.com/mi.negocio/'
        );
        assert.equal(
            parseSocialUrl('linkedin', 'https://mx.linkedin.com/in/alguien'),
            'https://mx.linkedin.com/in/alguien'
        );
    });

    it('completa el https cuando se copia sin protocolo', () => {
        assert.equal(parseSocialUrl('instagram', 'instagram.com/mi.negocio'), 'https://instagram.com/mi.negocio');
        assert.equal(
            parseSocialUrl('facebook', 'm.facebook.com/profile.php?id=123'),
            'https://m.facebook.com/profile.php?id=123'
        );
    });

    it('rechaza el enlace de otra red', () => {
        assert.equal(parseSocialUrl('facebook', 'https://instagram.com/mi.negocio'), null);
        assert.equal(parseSocialUrl('instagram', 'https://facebook.com/mi.negocio'), null);
        assert.equal(parseSocialUrl('linkedin', 'https://twitter.com/alguien'), null);
    });

    it('rechaza dominios parecidos y enlaces que esconden otro destino', () => {
        assert.equal(parseSocialUrl('facebook', 'https://notfacebook.com/mi.negocio'), null);
        assert.equal(parseSocialUrl('facebook', 'https://facebook.com.malo.mx/mi.negocio'), null);
        assert.equal(parseSocialUrl('facebook', 'https://facebook.com@malo.mx/mi.negocio'), null);
    });

    it('rechaza lo que no es un enlace web o no trae perfil', () => {
        assert.equal(parseSocialUrl('facebook', 'https://facebook.com'), null);
        assert.equal(parseSocialUrl('facebook', 'https://facebook.com/'), null);
        assert.equal(parseSocialUrl('facebook', 'javascript:alert(1)'), null);
        assert.equal(parseSocialUrl('facebook', 'mi negocio'), null);
        assert.equal(parseSocialUrl('facebook', `https://facebook.com/${'a'.repeat(200)}`), null);
    });
});

describe('isSocialUrl', () => {
    it('detecta redes sociales y mensajería, con o sin protocolo y con subdominios', () => {
        for (const url of [
            'https://facebook.com/mi.negocio',
            'facebook.com/mi.negocio',
            'https://www.instagram.com/mi.negocio',
            'https://linkedin.com/in/alguien',
            'https://x.com/alguien',
            'https://www.tiktok.com/@alguien',
            'https://youtu.be/abc',
            'https://wa.me/5233123456',
            'https://fb.me/mi.negocio',
        ]) {
            assert.equal(isSocialUrl(url), true, url);
        }
    });

    it('no confunde un sitio propio con una red', () => {
        for (const url of ['https://www.tunegocio.com', 'https://notfacebook.com', 'https://tunegocio.mx/instagram']) {
            assert.equal(isSocialUrl(url), false, url);
        }
    });
});
