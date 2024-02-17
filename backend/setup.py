#!/usr/bin/env python3

from setuptools import setup, find_packages

setup(name='aci',
      version='1.0.0',
      packages=find_packages(),
      scripts=['app.py', 'migrate.py'],
      )
