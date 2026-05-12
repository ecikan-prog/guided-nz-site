data = open('/home/ubuntu/guided-nz-tours/server/_core/email.ts', 'r').read()
lines = data.split('\n')
for i, line in enumerate(lines, start=1):
    if i >= 725:
        if '\\`' in line:
            print(f'Line {i} has escaped backtick: {line[:120]}')
        if '\\$' in line:
            print(f'Line {i} has escaped dollar: {line[:120]}')
print("Done checking")
