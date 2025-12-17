const path = require("path");
const webpack = require("webpack");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");
const BrowserSyncPlugin = require("browser-sync-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const ESLintPlugin = require("eslint-webpack-plugin");
const MinifyJSONWebpackPlugin = require("minify-json-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");

// build mode
const eBUILD_MODE = {
  kDEV: 0,
  kSTAGE: 1,
  kRELEASE: 2
};

module.exports = (_env, _arg) => {
  var root = "./";
  var dataPath = "./resources/";
  var configOverride = "stGameConfigOverride";
  var appPath = "./src/stMain.js";
  var mode = "development";
  var buildMode = eBUILD_MODE.kDEV;

  // set the config trough the params
  var params = {
    prefix: "st",
    themeName: "",
    devOpt: true,
    serverType: "HLocal",
    buildType: "dev"
  };

  if (_env || (_arg && _arg._env)) {
    params = (_arg._env) ? _arg._env : _env;
    configOverride = params.prefix + "GameConfigOverride";
    root = "./themes/" + params.themeName;
    appPath = root + "/src/" + params.prefix + "Main.js";
    params.devOpt = (params.devOpt == "true");
    buildMode = ((params.buildType == "release" ? eBUILD_MODE.kRELEASE : 
                 (params.buildType == "stage" ? eBUILD_MODE.kSTAGE : eBUILD_MODE.kDEV)));
    dataPath = root + "/resources/";
  }

  // html webpack plugin config
  var htmlWebpackPluginConfig = {
    filename: "../index.html",
    template: root + "/src/index.html",
    chunks: ["vendor", "app"],
    chunksSortMode: "auto",
    minify: (buildMode == eBUILD_MODE.kRELEASE),
    hash: (buildMode == eBUILD_MODE.kRELEASE)
  };

  // complete the optimization settings for release/stage
  if (buildMode == eBUILD_MODE.kRELEASE || buildMode == eBUILD_MODE.kSTAGE) {
    htmlWebpackPluginConfig.filename = "./index.html";
  }

  // complete the optimization settings for release
  if ((buildMode == eBUILD_MODE.kRELEASE)) {
    mode = "production";
    htmlWebpackPluginConfig.minify = {
      removeAttributeQuotes: true,
      collapseWhitespace: true,
      html5: true,
      minifyCSS: true,
      minifyJS: true,
      minifyURLs: true,
      removeComments: true,
      removeEmptyAttributes: true
    };
  }

  // Set default config settings
  var config = {
    entry: {
      app: [path.resolve(__dirname, appPath)],
      vendor: ["phaser"]
    },
    mode: mode,
    output: {
      pathinfo: true,
      path: path.resolve(__dirname, "./dist"),
      publicPath: "./",
      filename: "[name].js",
      chunkFilename: "[name].js"
    },
    watch: (buildMode == eBUILD_MODE.kDEV),
    plugins: [
      new HtmlWebpackPlugin(htmlWebpackPluginConfig),
      new webpack.DefinePlugin({
        CANVAS_RENDERER: JSON.stringify(true),
        WEBGL_RENDERER: JSON.stringify(true),
        __DATA_PATH__: JSON.stringify(dataPath),
        __CONFIG_OVERRIDE__: JSON.stringify(configOverride),
        __SERVER_TYPE__: JSON.stringify(params.serverType),
        __DEV_OPT__: JSON.stringify(params.devOpt)
      }),
      new CleanWebpackPlugin(),
      new MinifyJSONWebpackPlugin(),
      new ESLintPlugin()
    ],
  };

  // add local server id nedded for dev
  if (buildMode == eBUILD_MODE.kRELEASE || buildMode == eBUILD_MODE.kSTAGE) {
    config.plugins.push(new CopyPlugin({
      patterns: [
        { from: dataPath, to: dataPath },
        { from: "resources", to: "resources" }]
    }));
  }
  else
  {
    config.plugins.push(new BrowserSyncPlugin({
      host: "localhost",
      port: 3000,
      server: {
        baseDir: ["./", "./dist"]
      }
    }));
  }

  // aditional settings
  if (buildMode == eBUILD_MODE.kRELEASE) {
    config.optimization = {
      nodeEnv: "production",
      minimize: true,
      minimizer: [
        new TerserPlugin({
          extractComments: false,
          cache: true,
          terserOptions: {
            ecma: undefined,
            warnings: false,
            parse: {},
            compress: {},
            mangle: true, // Note `mangle.properties` is `false` by default.
            module: false,
            output: { comments: false },
            toplevel: false,
            nameCache: null,
            ie8: false,
            keep_classnames: undefined,
            keep_fnames: false,
            safari10: false,
          },
          sourceMap: false,
          parallel: true,
        })
      ],
      splitChunks: {
        chunks: "all",
        automaticNameDelimiter: "_",
        cacheGroups: {
          node_modules: {
            test: /[\\/]node_modules[\\/]/,
            priority: -10,
            reuseExistingChunk: true,
            name: "node_modules",
            maxSize: 244000
          },
          stun: {
            test: /[\\/]src[\\/]/,
            priority: -10,
            reuseExistingChunk: true,
            name: "stun",
            maxSize: 244000
          },
          default: false
        }
      }
    };
  }

  return [config];
};