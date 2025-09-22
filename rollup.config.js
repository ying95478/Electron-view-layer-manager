const resolve = require('@rollup/plugin-node-resolve');
const commonjs = require('@rollup/plugin-commonjs');
const typescript = require('@rollup/plugin-typescript');
const terser = require('@rollup/plugin-terser');
const dts = require('rollup-plugin-dts').default;

// 导入 package.json
const pkg = require('./package.json');

module.exports = [
  {
    input: 'src/index.ts',
    output: [
      {
        file: pkg.main, // CommonJS 格式，用于 Node.js 等环境
        format: 'cjs',
        sourcemap: true,
      },
      {
        file: pkg.module, // ES Module 格式，用于支持 ES6 import 的环境
        format: 'esm',
        sourcemap: true,
      },
      {
        file: 'dist/index.umd.js', // UMD 格式，兼容浏览器全局变量和 AMD、CommonJS
        format: 'umd',
        name: 'ElectronViewLayerManager', // 你的库的全局变量名
        sourcemap: true,
      },
    ],
    // 使用的插件
    plugins: [
      resolve(),
      commonjs(),
      typescript({ tsconfig: './tsconfig.json' }), // 编译 TypeScript
      terser(),
    ],
    external: [...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.peerDependencies || {})],
  },
  {
    input: 'src/index.ts',
    output: [{ file: 'dist/index.d.ts', format: 'esm' }],
    plugins: [dts()],
  },
];