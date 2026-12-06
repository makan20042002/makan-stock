using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using System.Text.RegularExpressions;
using System.Windows.Forms;
[assembly: AssemblyTitle("MAKAN STOCK")]
[assembly: AssemblyCompany("MAKAN LAB")]
[assembly: AssemblyProduct("MAKAN STOCK Inventory")]
[assembly: AssemblyVersion("1.6.1.0")]
[assembly: AssemblyFileVersion("1.6.1.0")]
[assembly: AssemblyCopyright("Copyright 2026 Makan - MIT License")]
internal static class Launcher {
  static string SelectCompany(string root) {
    string folder=Path.Combine(root,"data","companies");Directory.CreateDirectory(folder);
    using(Form form=new Form()) {
      form.Text="MAKAN STOCK Companies / شرکت‌ها";form.Width=560;form.Height=390;form.StartPosition=FormStartPosition.CenterScreen;form.RightToLeft=RightToLeft.Yes;
      ListBox list=new ListBox(){Left=20,Top=50,Width=500,Height=165};List<string> ids=new List<string>();
      Label hint=new Label(){Left=20,Top=15,Width=500,Height=30,Text="شرکت را انتخاب کنید / Select a company workspace"};
      Action load=()=>{list.Items.Clear();ids.Clear();list.Items.Add("شرکت اصلی / Main company");ids.Add("default");foreach(string dir in Directory.GetDirectories(folder)){string id=Path.GetFileName(dir);if(!Regex.IsMatch(id,"^[a-fA-F0-9-]{36}$"))continue;string name=id,file=Path.Combine(dir,"company-name.txt");if(File.Exists(file))name=File.ReadAllText(file,Encoding.UTF8);list.Items.Add(name);ids.Add(id);}list.SelectedIndex=0;};load();
      TextBox nameBox=new TextBox(){Left=20,Top=235,Width=330,MaxLength=100};
      Button create=new Button(){Left=365,Top=230,Width=155,Height=35,Text="شرکت جدید / New"};
      Button open=new Button(){Left=20,Top=285,Width=500,Height=40,Text="ورود به شرکت / Open company",DialogResult=DialogResult.OK};
      create.Click+=(sender,e)=>{string name=nameBox.Text.Trim();if(name.Length==0)return;string id=Guid.NewGuid().ToString(),dir=Path.Combine(folder,id);Directory.CreateDirectory(dir);File.WriteAllText(Path.Combine(dir,"company-name.txt"),name,new UTF8Encoding(false));load();list.SelectedIndex=ids.IndexOf(id);nameBox.Clear();};
      form.Controls.AddRange(new Control[]{hint,list,nameBox,create,open});form.AcceptButton=open;
      return form.ShowDialog()==DialogResult.OK&&list.SelectedIndex>=0?ids[list.SelectedIndex]:null;
    }
  }
  static bool ConnectionDialog(string root) {
    using(Form form=new Form()) {
      form.Text="اتصال به سرور / Server connection";form.Width=640;form.Height=260;form.StartPosition=FormStartPosition.CenterScreen;
      string file=Path.Combine(root,"data","server-url.txt");
      Label label=new Label(){Left=20,Top=20,Width=580,Height=55,Text="نشانی HTTPS سرور مشترک، با گواهی معتبر. خالی = همین رایانه.\nShared server HTTPS URL with a valid certificate. Blank = local."};
      TextBox url=new TextBox(){Left=20,Top=85,Width=580,Text=File.Exists(file)?File.ReadAllText(file).Trim():""};
      Button save=new Button(){Left=20,Top=140,Width=580,Height=40,Text="ذخیره و اتصال / Save and connect"};
      save.Click+=(sender,e)=>{Uri uri;string value=url.Text.Trim();if(value.Length>0&&(!Uri.TryCreate(value,UriKind.Absolute,out uri)||uri.Scheme!="https"||uri.UserInfo.Length>0||uri.AbsolutePath!="/"||uri.Query.Length>0||uri.Fragment.Length>0)){MessageBox.Show("Use the HTTPS server root URL, without credentials or a path.");return;}Directory.CreateDirectory(Path.GetDirectoryName(file));File.WriteAllText(file,value,new UTF8Encoding(false));form.DialogResult=DialogResult.OK;form.Close();};
      form.Controls.AddRange(new Control[]{label,url,save});form.AcceptButton=save;return form.ShowDialog()==DialogResult.OK;
    }
  }
  static string Consolidate(string root) {
    using(Form form=new Form()) {
      form.Text="گزارش تجمیعی با ورود مستقل شرکت‌ها / Consolidated report";form.Width=850;form.Height=430;form.StartPosition=FormStartPosition.CenterScreen;
      Label hint=new Label(){Left=20,Top=15,Width=790,Height=45,Text="برای هر شرکت حساب همان شرکت را وارد کنید. گزارش فقط اطلاعات مجاز آن حساب را می‌خواند.\nEnter each company's own account. Credentials are not saved."};
      DataGridView grid=new DataGridView(){Left=20,Top=65,Width=790,Height=245,AllowUserToAddRows=false,AllowUserToDeleteRows=false,AutoSizeColumnsMode=DataGridViewAutoSizeColumnsMode.Fill};
      grid.Columns.Add(new DataGridViewCheckBoxColumn(){Name="chosen",HeaderText="انتخاب / Select"});grid.Columns.Add("company","شرکت / Company");grid.Columns.Add("username","Username");grid.Columns.Add("password","Password");grid.Columns[1].ReadOnly=true;
      List<string> ids=new List<string>();grid.Rows.Add(false,"شرکت اصلی / Main company","","");ids.Add("default");string parent=Path.Combine(root,"data","companies");if(Directory.Exists(parent))foreach(string dir in Directory.GetDirectories(parent)){string id=Path.GetFileName(dir);if(!Regex.IsMatch(id,"^[a-fA-F0-9-]{36}$"))continue;string file=Path.Combine(dir,"company-name.txt");grid.Rows.Add(false,File.Exists(file)?File.ReadAllText(file):id,"","");ids.Add(id);}
      grid.CellFormatting+=(sender,e)=>{if(e.ColumnIndex==3&&e.Value!=null){e.Value=new string('*',e.Value.ToString().Length);e.FormattingApplied=true;}};
      grid.EditingControlShowing+=(sender,e)=>{TextBox box=e.Control as TextBox;if(box!=null)box.UseSystemPasswordChar=grid.CurrentCell.ColumnIndex==3;};
      Button run=new Button(){Left=20,Top=325,Width=790,Height=40,Text="ساخت گزارش / Generate report"};string report=null;
      run.Click+=(sender,e)=>{grid.EndEdit();List<Dictionary<string,string>> entries=new List<Dictionary<string,string>>();for(int i=0;i<grid.Rows.Count;i++)if(Convert.ToBoolean(grid.Rows[i].Cells[0].Value??false))entries.Add(new Dictionary<string,string>{{"id",ids[i]},{"username",Convert.ToString(grid.Rows[i].Cells[2].Value)},{"password",Convert.ToString(grid.Rows[i].Cells[3].Value)}});if(entries.Count==0)return;run.Enabled=false;try{ProcessStartInfo start=new ProcessStartInfo(Path.Combine(root,"runtime","node.exe"),"\""+Path.Combine(root,"src","consolidate.mjs")+"\""){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,RedirectStandardInput=true,RedirectStandardOutput=true,RedirectStandardError=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8};using(Process child=Process.Start(start)){child.StandardInput.Write(new JavaScriptSerializer().Serialize(entries));child.StandardInput.Close();string output=child.StandardOutput.ReadToEnd(),error=child.StandardError.ReadToEnd();child.WaitForExit();if(child.ExitCode!=0)throw new Exception(error);report=output.Trim();}form.DialogResult=DialogResult.OK;form.Close();}catch(Exception error){MessageBox.Show(error.Message,"MAKAN STOCK");}finally{run.Enabled=true;}};
      form.Controls.AddRange(new Control[]{hint,grid,run});form.ShowDialog();return report;
    }
  }
  [STAThread] static int Main(string[] args) {
    string root=AppDomain.CurrentDomain.BaseDirectory;
    try {
      if(Array.IndexOf(args,"--connect")>=0&&!ConnectionDialog(root))return 0;
      if(Array.IndexOf(args,"--consolidate")>=0){string report=Consolidate(root);if(report!=null)Process.Start(new ProcessStartInfo(Path.Combine(root,"desktop","MAKAN-STOCK-Desktop.exe"),"--report="+report){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true});return 0;}
      if(Array.IndexOf(args,"--guide")>=0 || Array.IndexOf(args,"--network-guide")>=0) { string viewer=Path.Combine(root,"desktop","MAKAN-STOCK-Desktop.exe"); if(!File.Exists(viewer))throw new Exception("Desktop runtime missing"); Process.Start(new ProcessStartInfo(viewer,(File.Exists(Path.Combine(root,"data","server-url.txt"))&&File.ReadAllText(Path.Combine(root,"data","server-url.txt")).Trim().Length>0?"--network ":"")+(Array.IndexOf(args,"--network-guide")>=0?"--network-guide":"--guide")){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden}); return 0; }
      string runtime=Path.Combine(root,"runtime","node.exe"),script=Path.Combine(root,"src","launcher.mjs");
      if(!File.Exists(runtime)||!File.Exists(script))throw new Exception("فایل‌های برنامه کامل نیستند. نصب‌کننده را دوباره اجرا کنید.");
      string arguments="\""+script+"\"";
      string selected=null;int index=Array.IndexOf(args,"--company");
      if(index>=0){if(index+1>=args.Length||!Regex.IsMatch(args[index+1],"^(default|[a-fA-F0-9-]{36})$"))throw new Exception("Invalid company ID");selected=args[index+1];}
      if(Array.IndexOf(args,"--companies")>=0){selected=SelectCompany(root);if(selected==null)return 0;}
      if(Array.IndexOf(args,"--no-browser")<0 && Array.IndexOf(args,"--stop")<0 && Array.IndexOf(args,"--stop-all")<0) {
        string desktop=Path.Combine(root,"desktop","MAKAN-STOCK-Desktop.exe");
        if(!File.Exists(desktop))throw new Exception("Desktop runtime is missing. Extract or install the complete package.");
        Process.Start(new ProcessStartInfo(desktop,(selected==null&&File.Exists(Path.Combine(root,"data","server-url.txt"))&&File.ReadAllText(Path.Combine(root,"data","server-url.txt")).Trim().Length>0)?"--network":"--company="+(selected??"default")){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden});return 0;
      }
      if(selected!=null)arguments+=" --company "+selected;
      if(Array.IndexOf(args,"--stop-all")>=0)arguments+=" --stop-all";
      if(Array.IndexOf(args,"--stop")>=0)arguments+=" --stop";
      if(Array.IndexOf(args,"--no-browser")>=0)arguments+=" --no-browser";
      ProcessStartInfo start=new ProcessStartInfo(runtime,arguments){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden,RedirectStandardError=true,RedirectStandardOutput=true,StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8};
      using(Process p=new Process()) { p.StartInfo=start; StringBuilder stdout=new StringBuilder(),stderr=new StringBuilder(); p.OutputDataReceived+=(sender,e)=>{if(e.Data!=null)stdout.AppendLine(e.Data);}; p.ErrorDataReceived+=(sender,e)=>{if(e.Data!=null)stderr.AppendLine(e.Data);}; p.Start(); p.BeginOutputReadLine(); p.BeginErrorReadLine(); if(!p.WaitForExit(25000)){try{p.Kill();}catch{}throw new Exception("اجرای برنامه طول کشید. فایل data/server.log را بررسی کنید.");} p.WaitForExit(); if(p.ExitCode!=0)throw new Exception(stderr.Length>0?stderr.ToString():stdout.ToString());return p.ExitCode; }
    } catch(Exception e) { MessageBox.Show("برنامه انبارداری ماکان - MAKAN LAB\n\n"+e.Message,"MAKAN STOCK",MessageBoxButtons.OK,MessageBoxIcon.Error,MessageBoxDefaultButton.Button1,MessageBoxOptions.RtlReading|MessageBoxOptions.RightAlign); return 1; }
  }
}
