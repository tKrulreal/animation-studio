import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from validate_episode import ROOT,check_approval,validate_data


class PipelineTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.folder=ROOT/'episodes/ep001'
        cls.data=json.loads((cls.folder/'timing.json').read_text('utf-8'))

    def test_real_wavs_and_captions_cover_episode(self):
        result=validate_data(self.data,ROOT/'public',self.folder/'narration.wav')
        self.assertEqual(result['caption_units'],17)
        self.assertEqual(result['scenes'],7)

    def test_rejects_overlapping_dialogue(self):
        invalid=copy.deepcopy(self.data)
        invalid['segments'][1]['from']=0
        with self.assertRaisesRegex(AssertionError,'overlap'):
            validate_data(invalid,ROOT/'public',self.folder/'narration.wav')

    def test_rejects_stale_subtitles(self):
        invalid=copy.deepcopy(self.data)
        invalid['captions'][0]['text']='Sai nội dung'
        with self.assertRaises(AssertionError):
            validate_data(invalid,ROOT/'public',self.folder/'narration.wav')

    def test_approval_expires_when_story_changes(self):
        with tempfile.TemporaryDirectory(dir=ROOT/'tools/tmp') as temp:
            changed=Path(temp)/'episode.json'
            changed.write_bytes((self.folder/'episode.json').read_bytes()+b'\n')
            self.assertTrue(check_approval(self.folder/'episode.json',self.folder/'approval.json'))
            self.assertFalse(check_approval(changed,self.folder/'approval.json'))


if __name__=='__main__':
    unittest.main()
