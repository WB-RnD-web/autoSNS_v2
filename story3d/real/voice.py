import sys; import os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE)); import build as B
tm=B.prepare(HERE+'/ep_dam',os.path.abspath('w_dam'))
for e in tm:
    print(e['off'],e['dur']); [print(l['s'],l['e'],l['c'],l['w']) for l in e['L']]
