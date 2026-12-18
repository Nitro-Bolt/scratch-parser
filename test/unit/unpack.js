var fs = require('fs');
var path = require('path');
var test = require('node:test');
var assert = require('node:assert/strict');
var JSZip = require('@turbowarp/jszip');
var unpack = require('../../lib/unpack');

var fixtures = {
    sb: path.resolve(__dirname, '../fixtures/data/_example.sb'),
    sb2: path.resolve(__dirname, '../fixtures/data/_example.sb2'),
    json: path.resolve(__dirname, '../fixtures/data/_example.json')
};

for (var i in fixtures) {
    fixtures[i] = fs.readFileSync(fixtures[i]);
}

test('spec', function (t, done) {
    assert.equal(typeof unpack, 'function');
    done();
});

test('sb', function (t, done) {
    var buffer = Buffer.from(fixtures.sb);
    unpack(buffer, false, function (err, res) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof res, 'undefined');
        done();
    });
});

test('sb2', function (t, done) {
    var buffer = Buffer.from(fixtures.sb2);
    unpack(buffer, false, function (err, res) {
        assert.equal(err, null);
        assert.equal(Array.isArray(res), true);
        assert.equal(typeof res[0], 'string');
        assert.doesNotThrow(function () {
            JSON.parse(res[0]);
        });
        assert.equal(res[1] instanceof JSZip, true);
        done();
    });
});

test('sb2 does not validate as sprite', function (t, done) {
    var buffer = Buffer.from(fixtures.sb2);
    unpack(buffer, true, function (err, res) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof res, 'undefined');
        done();
    });
});

test('json', function (t, done) {
    var buffer = Buffer.from(fixtures.json);
    unpack(buffer, false, function (err, res) {
        assert.equal(err, null);
        assert.equal(Array.isArray(res), true);
        assert.equal(typeof res[0], 'string');
        assert.doesNotThrow(function () {
            JSON.parse(res[0]);
        });
        assert.equal(res[1], null);
        done();
    });
});

test('json utf-8 string', function (t, done) {
    var buffer = Buffer.from(fixtures.json);
    unpack(buffer.toString('utf-8'), false, function (err, res) {
        assert.equal(err, null);
        assert.equal(Array.isArray(res), true);
        assert.equal(typeof res[0], 'string');
        assert.doesNotThrow(function () {
            JSON.parse(res[0]);
        });
        assert.equal(res[1], null);
        done();
    });
});

test('invalid string', function (t, done) {
    unpack('this is not json', false, function (err, res) {
        assert.equal(err, null);
        assert.equal(Array.isArray(res), true);
        assert.equal(typeof res[0], 'string');
        assert.throws(function () {
            JSON.parse(res[0]);
        });
        assert.equal(res[1], null);
    });
    unpack('this is not json', true, function (err, res) {
        assert.equal(err, null);
        assert.equal(Array.isArray(res), true);
        assert.equal(typeof res[0], 'string');
        assert.throws(function () {
            JSON.parse(res[0]);
        });
        assert.equal(res[1], null);
        done();
    });
});

test('undefined', function (t, done) {
    unpack(false, undefined, function (err, res) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof res, 'undefined');
        done();
    });
});

test('null', function (t, done) {
    unpack(false, null, function (err, obj) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof obj, 'undefined');
        done();
    });
});

test('object', function (t, done) {
    unpack(false, {}, function (err, obj) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof obj, 'undefined');
        done();
    });
});

test('browser binary inputs', async function (t) {
    var json = fixtures.json;
    var sb2 = fixtures.sb2;
    var copy = function (buffer) {
        return new Uint8Array(buffer);
    };
    var inputs = {
        'Uint8Array json': copy(json),
        'ArrayBuffer json': copy(json).buffer,
        'Uint8Array json with offset': (function () {
            var padded = new Uint8Array(json.length + 3);
            padded.set(json, 3);
            return padded.subarray(3);
        }()),
        'DataView json': new DataView(copy(json).buffer),
        'plain array json': Array.from(json),
        'Uint8Array sb2': copy(sb2),
        'ArrayBuffer sb2': copy(sb2).buffer
    };
    for (var name in inputs) {
        await t.test(name, function () {
            return new Promise(function (resolve) {
                unpack(inputs[name], false, function (err, res) {
                    assert.equal(err, null);
                    assert.doesNotThrow(function () {
                        JSON.parse(res[0]);
                    });
                    resolve();
                });
            });
        });
    }
});

test('does not need the Buffer global', function (t, done) {
    var input = new Uint8Array(fixtures.json);
    var savedBuffer = globalThis.Buffer;
    delete globalThis.Buffer;
    try {
        // The non-zip path calls the callback synchronously
        unpack(input, false, function (err, res) {
            assert.equal(err, null);
            assert.equal(typeof res[0], 'string');
        });
    } finally {
        globalThis.Buffer = savedBuffer;
    }
    done();
});

test('number', function (t, done) {
    unpack(5, false, function (err, res) {
        assert.equal(typeof err, 'string');
        assert.equal(typeof res, 'undefined');
        done();
    });
});
