// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom/extend-expect';

// Polyfill TextEncoder/TextDecoder for the jsdom test environment:
// react-router-dom v7 instantiates TextEncoder at module load time, and the
// jsdom version used by jest 27 (react-scripts 5) does not provide it.
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
