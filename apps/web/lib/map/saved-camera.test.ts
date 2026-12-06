import { describe, expect, it } from 'vitest';
import { parseSavedCamera, type SavedCamera } from './saved-camera.ts';

const camera: SavedCamera = {
  cityId: 7,
  center: [6.96, 50.94],
  zoom: 11.2,
  bearing: 0,
  pitch: 0,
  padding: { top: 88, bottom: 420, left: 24, right: 24 },
};

describe('the map back where it was after the city page (FR-MAP-004)', () => {
  it('gives back the camera saved for the city', () => {
    expect(parseSavedCamera(JSON.stringify(camera), 7)).toEqual(camera);
  });

  it('gives nothing for another city, nothing saved or text it does not understand', () => {
    expect(parseSavedCamera(JSON.stringify(camera), 8)).toBeNull();
    expect(parseSavedCamera(null, 7)).toBeNull();
    expect(parseSavedCamera('not json', 7)).toBeNull();
    expect(parseSavedCamera(JSON.stringify({ ...camera, zoom: 'far' }), 7)).toBeNull();
  });
});
