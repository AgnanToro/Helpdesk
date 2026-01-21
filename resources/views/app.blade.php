<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <link rel="icon" type="image/png" href="/foto/polda.png">
    <link rel="icon" type="image/x-icon" href="/foto/favicon.ico">
    <link rel="icon" type="image/png" sizes="32x32" href="/foto/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/foto/favicon-16x16.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/foto/apple-touch-icon.png">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Helpdesk TIK Polda Jateng</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Tambahkan React Refresh untuk mengatasi masalah preamble --}}
    @viteReactRefresh

    {{-- Entry point React --}}
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
</head>
<body class="antialiased m-0 p-0 bg-white w-full min-h-screen">
    <div id="app" class="w-full min-h-screen"></div>
</body>
</html>
