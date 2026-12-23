'use strict';

const infobip = require('./infobip');
const scb = require('./scb');
const soprano = require('./soprano');
const telesign = require('./telesign');

function selectProvider(name) {
    switch (String(name || '').trim().toLowerCase()) {
        case 'infobip': return infobip;
        case 'scb': return scb;
        case 'soprano': return soprano;
        case 'telesign': return telesign;
        default: return null;
    }
}

module.exports = { selectProvider, infobip, scb, soprano, telesign };
