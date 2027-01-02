import { Component, h } from 'preact';
/** hertekent alleen als de eigenschappen echt anders zijn */
export const memo = (F, gelijk) => class extends Component { shouldComponentUpdate(p) { return !gelijk(this.props, p); } render() { return h(F, this.props); } };
