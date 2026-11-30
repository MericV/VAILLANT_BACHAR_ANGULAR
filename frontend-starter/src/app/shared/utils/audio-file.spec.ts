import { formatDuration, measureDuration, trackHue } from './audio-file';

describe('formatDuration', () => {
  it('affiche m:ss, h:mm:ss au-delà d’une heure, et « — » si la durée est inconnue', () => {
    expect(formatDuration(184)).toBe('3:04');
    expect(formatDuration(59.6)).toBe('1:00');
    expect(formatDuration(3725)).toBe('1:02:05');
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(undefined)).toBe('—');
  });
});

describe('trackHue', () => {
  it('donne des teintes variées à des identifiants presque identiques', () => {
    const hues = ['6735b0aa11c2e1b0012ab9001', '6735b0aa11c2e1b0012ab9002', '6735b0aa11c2e1b0012ab9003', '6735b0aa11c2e1b0012ab9004'].map(trackHue);
    expect(new Set(hues.map((h) => Math.round(h / 30))).size).toBeGreaterThanOrEqual(3); // au moins 3 familles de couleurs
    expect(trackHue('abc')).toBe(trackHue('abc')); // stable
  });
});

describe('measureDuration', () => {
  afterEach(() => vi.restoreAllMocks());
  const file = new File(['x'], 'a.mp3', { type: 'audio/mpeg' });

  it('lit la durée dans les métadonnées puis révoque l’ObjectURL', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:piste');
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    // Élément <audio> simulé : il « charge » ses métadonnées dès qu'on lui donne une source.
    class FakeAudio {
      duration = 184.5;
      preload = '';
      onloadedmetadata: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onloadedmetadata?.());
      }
    }
    vi.stubGlobal('Audio', FakeAudio);

    await expect(measureDuration(file)).resolves.toBe(184.5);
    expect(revoke).toHaveBeenCalledWith('blob:piste');
    vi.unstubAllGlobals();
  });

  it('renvoie null, sans rejeter, si le navigateur ne peut pas lire le fichier', async () => {
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      throw new TypeError('fichier illisible');
    });
    await expect(measureDuration(file)).resolves.toBeNull();
  });
});
