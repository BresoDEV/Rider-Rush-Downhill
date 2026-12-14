// Horizon generator for Ridge Rush. Cylindrical projection, sRGB.
#include <cmath>
#include <vector>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
using namespace std;
extern "C" size_t WebPEncodeRGB(const unsigned char*,int,int,int,float,unsigned char**);
extern "C" void WebPFree(void*);
const double TAU=M_PI*2;
const int W=4096,H=1536;
const double top=1.45,range=2.36;
struct C{
 double r,g,b;
 C(double r=0,double g=0,double b=0):r(r),g(g),b(b){}
 C operator+(C a)const{return {r+a.r,g+a.g,b+a.b};}
 C operator*(double t)const{return {r*t,g*t,b*t};}
};
double sat(double x){return min(1.,max(0.,x));}
double sm(double x){x=sat(x);return x*x*(3.-2.*x);}
C mix(C a,C b,double f){return a*(1-sat(f))+b*sat(f);}
double seed[512][512];
double noise(double x,double y){
 int i=floor(x),j=floor(y);
 double f=x-i,g=y-j;
 f*=f*(3-2*f);g*=g*(3-2*g);
 auto a=seed[j&511],b=seed[(j+1)&511];
 return (a[i&511]*(1-f)+a[(i+1)&511]*f)*(1-g)+(b[i&511]*(1-f)+b[(i+1)&511]*f)*g;
}
double fb(double x,double y,int n=6,double fall=.5){
 double r=0,k=.55;
 for(int i=0;i<n;i++){
 r+=noise(x,y)*k; k*=fall;
 double z=x;x=x*1.65+y*1.24+4.8;y=-z*1.24+y*1.65+54.9;
 }return r;
}
struct Palette{C high,low,haze,cloud,shine,dark,light,ice,sun;double angle,alt;};
Palette palettes[]={
 {{43,54,111},{255,149,112},{246,178,155},{97,63,122},{255,196,143},{33,32,65},{204,106,94},{255,207,172},{255,201,130},.345,.115},
 {{10,85,143},{125,194,221},{185,216,205},{125,159,184},{255,255,242},{14,46,59},{71,118,95},{222,245,243},{254,243,182},-.47,.41},
 {{22,74,157},{84,168,226},{255,206,145},{145,162,181},{255,242,219},{84,37,59},{224,104,50},{255,211,146},{255,234,177},.57,.49},
 {{7,10,43},{63,48,116},{249,98,120},{59,35,92},{221,93,148},{19,19,54},{47,40,101},{153,135,198},{220,244,255},-.23,.21}
};
int mode;
C pixels[W][H];
double elev(double x,double z,double d){
 double a=x/d,b=z/d, angle=atan2(a,b);
 double valley=1.-.59*exp(-pow((angle-.08)/.38,2.));
 double px=x+7.84*mode,pz=z+mode*25;
 double f=fb(px*.48,pz*.48,3);
 double m=1.-abs(fb(px*.88+31.+f,pz*.88,7,.51));
 m=m*m;
 if(mode==2){
 double v=fb(px*.72,pz*.72,5)+f*.38;
 m=.26*m+.13+sm((v-.05)*16)*.38+sm((v-.26)*21)*.33+sm((v-.45)*23)*.21+.03*noise(px*47,pz*47);
 }else{
 m+=.24*fb(px*.94,pz*.94,7,.56)+.18+f*.47;
 }
 double y=(.48*valley+.26)*m+.018*fb(px*27,pz*27,4);
 y+=(mode==2?.88:.68)*valley*sm((d-1.3)*.7);
 return (y*sm((d-.2)/.67)-1.10)/(d)+.016;
}
void render(int i){
 auto &p=palettes[mode];
 double a=TAU*(i/(double)W-.5),sx=sin(a),sz=cos(a);
 double sunD=cos(a-p.angle);
 int limit=H;
 for(double d=.25;d<15;d+=.0018*d){
 double x=d*sx,z=d*sz,h=elev(x,z,d);
 int y=clamp((int)((top-h)*H/range),0,H);
 if(y>=limit)continue;
 double delta=.003*d;
 double dx=(elev(x+delta,z,d)-h)*d/delta,dz=(elev(x,z+delta,d)-h)*d/delta;
 double light=sat((dx*.79-dz*.48+.22)/sqrt(dx*dx+dz*dz+1));
 double bare=h+(fb(x*3,z*3,5)*.08);
 double ice=mode==0||mode==1?sm((bare-(mode?.179:.022))*16)*sm((1.7-sqrt(dx*dx+dz*dz))*1.25):0;
 double haze=1.-exp(-d*(mode==3?.20:.24));
 double striation=mode==2? .85+.2*noise((h*d)*53,z*.27)+.07*noise(h*d*168,x*.25):1.;
 C rock=mix(p.dark,p.light,light*.96+.08)*striation;
 rock=mix(rock,mix(mode==0?C(138,114,169):C(126,177,204),p.ice,.1+light*1.22),ice);
 double grove=sm((mode==1?.135:-.02-bare)*12);
 if(mode==1)grove=sm((.13-bare)*15);
 if(mode!=2)rock=mix(rock,mode==0?C(25,30,54):mode==1?C(9,44,45):C(11,15,46),.76*grove);
 C mist=mix(p.haze,p.low,sat(h*2+.18));
 double gleam=exp((sunD-1)*9)*exp(-abs(h-p.alt)*4);
 C col=mix(rock,mist,haze)+p.sun*((mode==0?.55:.13)*gleam);
 for(int j=y;j<limit;j++)pixels[i][j]=col;
 limit=y;
 }
 for(int j=0;j<limit;j++){
 double h=top-j*range/H;
 double l=1/sqrt(1+h*h),q=1-(sunD+h*p.alt)*l/sqrt(1+p.alt*p.alt);
 C c=mix(p.low,p.high,1-exp(-max(0.,h-.04)*2.9));
 c=mix(c,p.haze,exp(-max(0.,h)*10.));
 double u=1./max(.065,h+.07);
 double n=fb(sx*u*1.54+mode*4,sz*u*1.54,7,.54);
 double n2=fb(sx*u*1.55-9,sz*u*1.55+8,6);
 double strength=sm((n+.07)*3.4)*sm((h+.01)*7);
 C lit=mix(p.cloud,p.shine,.23-n*.98+n2*.43+exp(-q*5)*.36);
 c=mix(c,lit,strength*(mode==3?.48:.83));
 c=c+p.shine*(.11*sm((n2-.1)*3)*sm(h*9));
 if(mode==3&&noise(i*14,j*14)>.977 && h>.14)c=c+C(121,158,201)*(1.-strength);
 double glow=mode==3?.23:mode==0?1.:.47;
 c=c+p.sun*(glow*(exp(-q*10)*.32+exp(-q*86)*.35+exp(-q*490)*.49+exp(-q*2900)*.42));
 double disc=mode==3?.00083:.00044;
 c=mix(c,mode==3?C(213,238,255):C(255,255,241),sm((disc-q)*20000.));
 pixels[i][j]=c;
 }
}
int main(){
 srand(1544);
 for(auto &r:seed)for(auto &a:r)a=rand()*2./RAND_MAX-1;
 for(mode=0;mode<4;mode++){
 #pragma omp parallel for schedule(dynamic,8)
 for(int i=0;i<W;i++)render(i);
 vector<unsigned char> bytes;bytes.reserve(W*H*3);
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
 auto c=pixels[i][j];double grain=rand()*3./RAND_MAX-1.5;
 for(double a:{c.r,c.g,c.b})bytes.push_back(clamp(a+grain,0.,255.));
 }
 unsigned char* webp;size_t len=WebPEncodeRGB(bytes.data(),W,H,W*3,90,&webp);
 char name[64];sprintf(name,"scenery/sky%d.webp",mode);
 auto f=fopen(name,"wb");fwrite(webp,1,len,f);fclose(f);WebPFree(webp);
 printf("%s %zd\n",name,len);fflush(stdout);
 }}

