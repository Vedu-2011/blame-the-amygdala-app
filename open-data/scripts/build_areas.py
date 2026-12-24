"""Area centers, by rule, from one published atlas (AAL3) plus two named exceptions.
Center = the atlas voxel nearest the average position of the region, left and right separately.
Writes config/areas.json. Reads nothing from the study data."""
import json, numpy as np, nibabel as nib
from nilearn import datasets
D='raw/atlas'
a=datasets.fetch_atlas_aal(data_dir=D, verbose=0); im=nib.load(a.maps); L=np.asarray(im.dataobj).round().astype(int)
idx={l:int(i) for l,i in zip(a.labels,a.indices)}
p=datasets.fetch_atlas_pauli_2017('deterministic',data_dir=D, verbose=0); pim=nib.load(p.maps); PL=np.asarray(pim.dataobj).round().astype(int)
def xyz(mask,aff): return nib.affines.apply_affine(aff,np.argwhere(mask))
def near(q):
    c=q.mean(0); return [int(round(v)) for v in q[((q-c)**2).sum(1).argmin()]]
def reg(names,side):
    ids=[idx[f'{n}_{side}'] for n in names]; return xyz(np.isin(L,ids),im.affine)
def lr(*names): return [near(reg(names,s)) for s in 'LR']
def half(name,which,sides='LR'):
    out=[]
    for s in sides:
        q=reg([name],s); m=q[:,1].mean(); out.append(near(q[q[:,1]>=m] if which=='front' else q[q[:,1]<m]))
    return out
th=[l[:-2] for l in a.labels if l.startswith('Thal_') and l.endswith('_L')]
hq=xyz(PL==list(p.labels).index('HTH'),pim.affine)
hyp=[near(hq[hq[:,0]<0]),near(hq[hq[:,0]>0])]
A='AAL3'
R=[
('amygdala','amygdala',lr('Amygdala'),A+' Amygdala',['amygdala','amygdalae','amygdalas','amygdaloid']),
('hippocampus','hippocampus',lr('Hippocampus'),A+' Hippocampus',['hippocampus','hippocampal','hippocampi']),
('parahippocampal','parahippocampal gyrus',lr('ParaHippocampal'),A+' ParaHippocampal',['parahippocampal gyrus','parahippocampal cortex','parahippocampal']),
('insula_front','front insula',half('Insula','front'),A+' Insula, front half (split at its average y)',['anterior insula','front insula','anterior insular cortex','frontal insula']),
('insula_back','back insula',half('Insula','back'),A+' Insula, back half',['posterior insula','back insula','posterior insular cortex']),
('acc_upper','upper front cingulate',lr('ACC_sup'),A+' ACC_sup',['dorsal anterior cingulate','dorsal anterior cingulate cortex','dacc']),
('acc_front','front cingulate',lr('ACC_pre'),A+' ACC_pre',['pregenual anterior cingulate','rostral anterior cingulate']),
('acc_lower','lower front cingulate',lr('ACC_sub'),A+' ACC_sub',['subgenual anterior cingulate','subgenual cingulate','subgenual cortex']),
('cingulate_mid','middle cingulate',lr('Cingulate_Mid'),A+' Cingulate_Mid',['midcingulate','mid-cingulate','middle cingulate']),
('cingulate_back','back cingulate',lr('Cingulate_Post'),A+' Cingulate_Post',['posterior cingulate','posterior cingulate cortex','pcc']),
('precuneus','precuneus',lr('Precuneus'),A+' Precuneus',['precuneus']),
('vmpfc','lower middle prefrontal cortex',lr('Frontal_Med_Orb'),A+' Frontal_Med_Orb',['ventromedial prefrontal cortex','vmpfc','ventral medial prefrontal cortex']),
('dmpfc','upper middle prefrontal cortex',lr('Frontal_Sup_Medial'),A+' Frontal_Sup_Medial',['dorsomedial prefrontal cortex','dmpfc']),
('ofc','orbitofrontal cortex',lr('OFCmed','OFCant','OFCpost','OFClat'),A+' OFCmed+OFCant+OFCpost+OFClat',['orbitofrontal cortex','orbitofrontal','orbital frontal cortex','ofc']),
('dlpfc','upper outer prefrontal cortex',lr('Frontal_Mid_2'),A+' Frontal_Mid_2',['dorsolateral prefrontal cortex','dlpfc','dorsolateral prefrontal']),
('broca',"Broca's area",[lr('Frontal_Inf_Oper')[0],lr('Frontal_Inf_Tri')[0]],A+' left Frontal_Inf_Oper and left Frontal_Inf_Tri (two centers)',["broca's area","broca’s area",'broca area','left inferior frontal gyrus']),
('ifg_right','right inferior frontal gyrus',[lr('Frontal_Inf_Oper')[1],lr('Frontal_Inf_Tri')[1]],A+' right Frontal_Inf_Oper and right Frontal_Inf_Tri (two centers)',['right inferior frontal gyrus','right inferior frontal cortex']),
('wernicke',"Wernicke's area",half('Temporal_Sup','back','L'),A+' left Temporal_Sup, back half',["wernicke's area","wernicke’s area",'wernicke area']),
('auditory','hearing cortex',lr('Heschl'),A+' Heschl',['auditory cortex',"heschl's gyrus"]),
('motor','motor cortex',lr('Precentral'),A+' Precentral',['motor cortex','precentral gyrus']),
('sma','supplementary motor area',lr('Supp_Motor_Area'),A+' Supp_Motor_Area',['supplementary motor area','supplementary motor cortex']),
('somatosensory','touch cortex',lr('Postcentral'),A+' Postcentral',['somatosensory cortex','postcentral gyrus','sensory cortex']),
('visual_primary','primary visual cortex',lr('Calcarine'),A+' Calcarine',['visual cortex','primary visual cortex','calcarine']),
('occipital_outer','outer visual cortex',lr('Occipital_Mid'),A+' Occipital_Mid',['lateral occipital cortex','middle occipital gyrus']),
('fusiform','fusiform gyrus',lr('Fusiform'),A+' Fusiform',['fusiform gyrus','fusiform','fusiform cortex']),
('temporal_pole','temporal pole',lr('Temporal_Pole_Sup','Temporal_Pole_Mid'),A+' Temporal_Pole_Sup+Temporal_Pole_Mid',['temporal pole','temporal poles']),
('temporal_mid','middle temporal gyrus',lr('Temporal_Mid'),A+' Temporal_Mid',['middle temporal gyrus']),
('temporal_sup','superior temporal gyrus',lr('Temporal_Sup'),A+' Temporal_Sup',['superior temporal gyrus','superior temporal cortex']),
('angular','angular gyrus',lr('Angular'),A+' Angular',['angular gyrus']),
('supramarginal','supramarginal gyrus',lr('SupraMarginal'),A+' SupraMarginal',['supramarginal gyrus']),
('tpj','temporoparietal junction',[[-52,-58,25],[54,-52,23]],'Dufour et al. 2013, PLoS ONE 8(9):e75468, https://doi.org/10.1371/journal.pone.0075468 (centers of the left and right TPJ search regions for a false-belief task)',['temporoparietal junction','temporo-parietal junction','temporal parietal junction','tpj']),
('parietal_sup','superior parietal lobule',lr('Parietal_Sup'),A+' Parietal_Sup',['superior parietal lobule','superior parietal cortex']),
('parietal_inf','inferior parietal lobule',lr('Parietal_Inf'),A+' Parietal_Inf',['inferior parietal lobule','inferior parietal cortex']),
('caudate','caudate',lr('Caudate'),A+' Caudate',['caudate','caudate nucleus']),
('putamen','putamen',lr('Putamen'),A+' Putamen',['putamen']),
('pallidum','pallidum',lr('Pallidum'),A+' Pallidum',['pallidum','globus pallidus','ventral pallidum']),
('accumbens','nucleus accumbens',lr('N_Acc'),A+' N_Acc',['nucleus accumbens','accumbens','ventral striatum']),
('thalamus','thalamus',lr(*th),A+' all Thal_ parts joined',['thalamus','thalamic']),
('hypothalamus','hypothalamus',hyp,'Pauli, Nili & Tyszka 2018, Scientific Data 5:180063 (CIT168 atlas), HTH',['hypothalamus','hypothalamic']),
('vta','ventral tegmental area',lr('VTA'),A+' VTA',['ventral tegmental area','vta','ventral tegmentum']),
('substantia_nigra','substantia nigra',lr('SN_pc','SN_pr'),A+' SN_pc+SN_pr',['substantia nigra']),
('cerebellum','cerebellum',[c for n in('Cerebellum_4_5','Cerebellum_6','Cerebellum_Crus1','Cerebellum_8') for c in lr(n)],A+' Cerebellum_4_5, 6, Crus1 and 8 (eight centers; the cerebellum is large)',['cerebellum','cerebellar']),
]
# Names of an exact spot that sits away from the center I count. There is no count for these, so none of them is a name for an area above.
NO_COUNT=['fusiform face area', 'fusiform face areas', 'fusiform face region', 'fusiform face patch', 'fusiform body area', 'primary motor cortex', 'intraparietal sulcus', 'secondary somatosensory cortex', 'secondary auditory cortex']
O=[dict(id=i,label=l,centers=c,source=s,names=n) for i,l,c,s,n in R]; by={o['id']:o for o in O}
for i,l,parts,n in [('insula','insula',['insula_front','insula_back'],['insula','insular cortex','insulae','insular']),
 ('acc','anterior cingulate cortex',['acc_upper','acc_front','acc_lower'],['anterior cingulate cortex','anterior cingulate','acc']),
 ('striatum','striatum',['caudate','putamen','accumbens'],['striatum','dorsal striatum','striatal'])]:
    O.append(dict(id=i,label=l,centers=sum((by[x]['centers'] for x in parts),[]),source='All centers of: '+', '.join(parts),names=n,joined_from=parts))
json.dump(dict(atlas='AAL3v1 (Rolls, Huang, Lin, Feng & Joliot 2020, NeuroImage 206:116189)',areas=O,
 too_broad=['prefrontal cortex','frontal cortex','frontal lobe','frontal lobes','temporal lobe','parietal lobe','parietal cortex','occipital lobe','limbic system','cortex','neocortex','brainstem','brain stem','midbrain','basal ganglia','reward center','reward centre','reward centers','reward centres','reward system','pleasure center','pleasure centre','pleasure centers','pleasure centres','fear center','fear centre','default mode network','left brain','right brain','left hemisphere','right hemisphere','reptilian brain','lizard brain','cingulate cortex','medial prefrontal cortex'],no_count=NO_COUNT),open('config/areas.json','w'),indent=1,ensure_ascii=False)
for o in O: print(o['id'],o['centers'])
