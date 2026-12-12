/**
 * 统计 Unicode 码点数量（代理对算一个），等价于 ajv 运行时的 ucs2length。
 * @param {string} str
 * @returns {number}
 */
const ucs2length = str => {
    const len = str.length;
    let length = 0;
    let pos = 0;
    let value;
    while (pos < len) {
        length++;
        value = str.charCodeAt(pos++);
        if (value >= 0xD800 && value <= 0xDBFF && pos < len) {
            value = str.charCodeAt(pos);
            if ((value & 0xFC00) === 0xDC00) {
                pos++;
            }
        }
    }
    return length;
};

export default ucs2length;
