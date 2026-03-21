const path = require("path");

exports.loadFresh = (modulePath) => {
    const resolved = path.resolve(modulePath);

    delete require.cache[resolved];

    return require(resolved);
};