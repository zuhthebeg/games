import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../../lib/mp-lobby.js', import.meta.url), 'utf8');
const href = 'https://game.cocy.io/beasthunt/?watch=1&debug=1&u=host&room=old#private';
function invite(localInvite) {
  const window = {};
  vm.runInNewContext(source, {window, location:{href}, URL});
  return new URL(window.MultiplayerLobby.prototype._inviteUrl.call({_localInvite:localInvite,room:'r123ab'}));
}
test('Beast Hunt invites open the current room without host preferences or identity', () => {
  assert.equal(invite(()=>{}).href,'https://game.cocy.io/beasthunt/?room=r123ab');
});
test('default multiplayer invite generation remains unchanged', () => {
  const url = invite(null);
  assert.equal(url.searchParams.get('relay'),'do');
  assert.equal(url.searchParams.get('room'),'r123ab');
  assert.equal(url.searchParams.get('watch'),'1');
  assert.equal(url.searchParams.has('u'),false);
});
