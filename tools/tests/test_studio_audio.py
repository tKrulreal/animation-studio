import unittest
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio_audio import envelope, combine_layers
import numpy as np

class AudioLayers(unittest.TestCase):
    def test_fades_and_duck_only_music_under_voice(self):
        sr=1000
        voice=np.zeros((3000,2),dtype=np.float32);voice[1000:2000]=.2
        bed=np.ones_like(voice)*.1 # test signal only, not a musical composition
        gain=envelope(3000,sr,.2,.2)
        self.assertAlmostEqual(float(gain[0]),0)
        self.assertLess(float(gain[-1]),.01)
        combined,duck=combine_layers(voice,np.zeros_like(voice),bed,sr,True)
        self.assertLess(float(duck[1500]),float(duck[500])*.4)
        self.assertGreater(float(combined[1500,0]),.2)
        self.assertLessEqual(float(np.abs(combined).max()),.92)
    def test_clipping_is_prevented_and_nonfinite_is_rejected(self):
        loud=np.ones((100,2),dtype=np.float32)*.8
        mix,_=combine_layers(loud,loud,loud,1000,False)
        self.assertLessEqual(float(np.max(mix)),.92001)
        with self.assertRaises(ValueError):combine_layers(loud*np.nan,loud,loud,1000,False)
