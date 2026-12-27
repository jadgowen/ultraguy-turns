// Going through it first: a little of a fight, in a corner of the menu, so you can see what a thing does before you need it.
// It's a real one, on a pretend game, with something stood there to be hit. It's drawn on the big picture (the menu's in front of
// that), and the middle of it's copied into the corner.
import type { Sheet } from './art/pix';
import { dummy } from './art/foes';
import { BattleScene } from './battleScene';
import { getMap } from './game/maps';
import { SKILLS, type HeroId, type SkillId } from './game/data';
import type { Game } from './game/party';
import { GRADES, type Stage } from './render/stage';

export class Rehearsal {
  readonly el = document.createElement('div');
  private readonly to = document.createElement('canvas');
  private readonly scene: BattleScene;
  private who: HeroId;
  private pal?: HeroId;
  private what: SkillId | null | undefined;
  constructor(private readonly g: Game, where: string, art: (id: string) => Sheet, private readonly stage: Stage) {
    this.el.className = 'rehearsal'; this.el.append(this.to);
    this.who = g.party[0].id;
    const stood = dummy();
    this.scene = new BattleScene(this.pretend(this.who), ['bud', 'bud'], where, (id) => (id === 'bud' ? stood : art(id)), { show: this.el });
    stage.grade(GRADES[getMap(`arena_${where}`).mood]); stage.still = 0;
  }
  /** Nothing that happens in here happened. Whoever it is, and a couple of the others to try it on. */
  private pretend(id: HeroId, pal?: HeroId): Game { const g = structuredClone(this.g); return { ...g, flags: {}, party: [...g.party.filter((m) => m.id === id), ...g.party.filter((m) => m.id !== id).sort((a, b) => +(b.id === pal) - +(a.id === pal)).slice(0, 2)] }; }
  /** Nothing: they just stand there. */
  show(who: HeroId, what: SkillId | null): void {
    if (who === this.who && what === this.what) return;
    const pal = what ? SKILLS[what].duo?.find((x) => x !== who) : undefined;
    if (who !== this.who || pal !== this.pal) this.scene.recast(this.pretend(who, pal));
    this.who = who; this.what = what; this.pal = pal;
    void this.scene.rehearse(what);
  }
  get on(): boolean { return this.el.isConnected; }
  draw(dt: number, raw: number): void {
    const { scene: s, stage, to } = this, k = Math.min(devicePixelRatio, 2), w = Math.round(this.el.clientWidth * k), h = Math.round(this.el.clientHeight * k), from = stage.gl.domElement;
    s.update(dt); stage.still = 0; stage.focus = { at: s.focus, range: 2.6, soft: 7 };
    stage.render(s.world.scene, s.cam, raw);
    if (!w || !h) return;
    if (to.width !== w || to.height !== h) { to.width = w; to.height = h; }
    const c = s.crop(), z = from.width / innerWidth;
    to.getContext('2d')!.drawImage(from, c.x * z, c.y * z, c.w * z, c.h * z, 0, 0, w, h);
  }
  stop(): void { void this.scene.rehearse(null); this.scene.dispose(); this.el.remove(); }
}
