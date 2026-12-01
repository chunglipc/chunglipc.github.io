# 從 YouTube 頻道的公開 RSS 抓最新影片清單，存成 js/videos.js（網站直接讀）
# 用法：在 church-website 資料夾執行  powershell -ExecutionPolicy Bypass -File update-videos.ps1
# 可以設成 Windows「工作排程器」每週日下午自動執行
param([string]$ChannelId = 'UCh0NKtcg5sdtNdFpf2KW4Fw', [int]$Max = 15)

$url = "https://www.youtube.com/feeds/videos.xml?channel_id=$ChannelId"
$wc = New-Object Net.WebClient
$wc.Encoding = [Text.Encoding]::UTF8
[xml]$feed = $wc.DownloadString($url)

$ns = New-Object Xml.XmlNamespaceManager $feed.NameTable
$ns.AddNamespace('a', 'http://www.w3.org/2005/Atom')
$ns.AddNamespace('yt', 'http://www.youtube.com/xml/schemas/2015')
$ns.AddNamespace('media', 'http://search.yahoo.com/mrss/')

$videos = foreach ($e in $feed.SelectNodes('//a:entry', $ns) | Select-Object -First $Max) {
  [pscustomobject]@{
    id        = $e.SelectSingleNode('yt:videoId', $ns).InnerText
    title     = $e.SelectSingleNode('a:title', $ns).InnerText
    published = $e.SelectSingleNode('a:published', $ns).InnerText
    views     = [int]($e.SelectSingleNode('media:group/media:community/media:statistics', $ns).GetAttribute('views'))
  }
}

$json = $videos | ConvertTo-Json -Depth 3
$out = "/* 自動產生：update-videos.ps1（$(Get-Date -Format 'yyyy-MM-dd HH:mm')）請勿手動修改 */`nwindow.YT_CHANNEL = '$ChannelId';`nwindow.YT_VIDEOS = $json;`n"
[IO.File]::WriteAllText((Join-Path (Join-Path $PSScriptRoot 'js') 'videos.js'), $out, (New-Object Text.UTF8Encoding $false))
"已更新 $($videos.Count) 部影片"
