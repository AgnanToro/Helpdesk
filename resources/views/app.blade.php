<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Helpdesk TIK Polda Jateng</title>
    <meta name="csrf-token" content="{{ csrf_token() }}">

    {{-- Tambahkan React Refresh untuk mengatasi masalah preamble --}}
    @viteReactRefresh

    {{-- Entry point React --}}
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
</head>
<body class="antialiased m-0 p-0 bg-white w-full h-full overflow-hidden fixed inset-0">
    <div id="app" class="w-full h-full overflow-hidden"></div>
</body>
</html>
