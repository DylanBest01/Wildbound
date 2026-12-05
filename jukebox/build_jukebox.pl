#!/usr/bin/perl
# Builds jukebox.html from jukebox.src.html, copying the music straight out of the game's source
# so the jukebox always plays exactly what the game plays.
# usage (from the project folder): perl jukebox/build_jukebox.pl
use strict; use warnings;
use FindBin;
my $root = "$FindBin::Bin/..";
sub rd { my $f = shift; local $/; open my $h, '<:raw', $f or die "$f: $!"; my $t = <$h>; close $h; $t }

# engine.js: from the note table to just before defineTracks() is called
my $eng = rd("$root/src/engine.js");
$eng =~ /(^const NOTE_IDX.*?)^defineTracks\(\);/ms or die "engine music not found\n";
my $music = $1;
# the cave track is one statement; league.js has a whole music section (the Council and the Champion)
my @extra;
my $dun = rd("$root/src/dungeons.js");
$dun =~ /(^TRACKS\.cave = buildTrack\(.*?\}\);)\s*$/ms or die "TRACKS.cave not found\n";
push @extra, $1;
my $lea = rd("$root/src/league.js");
$lea =~ m{^/\* --- music -+ \*/\n(.*?)^/\* --- }ms or die "league music section not found\n";
push @extra, $1;
die "champion missing\n" unless $extra[-1] =~ /TRACKS\.champion = / && $extra[-1] =~ /TRACKS\.council = /;
# city.js has its own music section too (Jacaranda City)
my $cty = rd("$root/src/city.js");
$cty =~ m{^/\* --- music -+ \*/\n(.*?)^/\* --- }ms or die "city music section not found\n";
push @extra, $1;
my $glue = <<'JS';
// buildTrack already names every part; keep the chord chart too, for the key
{ const raw = buildTrack;
  buildTrack = t => { const r = raw(t); r.meta = { chords: t.chords, tr: t.tr || 0, intro: !!t.intro }; return r; }; }
defineTracks();
JS
my $out = rd("$root/jukebox/jukebox.src.html");
my $code = $music . $glue . join("\n", @extra) . "\n";
$code =~ s{</script}{<\\/script}g;
$out =~ s{//\@\@MUSIC\@\@}{$code} or die "placeholder missing\n";
# artifact.html is the fragment for publishing; jukebox.html is a full page to double-click and play
open my $h, '>:raw', "$root/jukebox/artifact.html" or die; print $h $out; close $h;
my $full = qq{<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n}
  . qq{<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}[hidden]{display:none!important}</style>\n</head>\n<body>\n$out</body>\n</html>\n};
open $h, '>:raw', "$root/jukebox/jukebox.html" or die; print $h $full; close $h;
printf "Built jukebox/artifact.html and jukebox/jukebox.html (%d KB)\n", length($out) / 1024;
